const zlib = require('zlib'), fs = require('fs');
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
class Img {
  constructor(w, h, c) { this.w = w; this.h = h; this.d = Buffer.alloc(w * h * 4); if (c) this.rect(0, 0, w, h, c); }
  px(x, y, c) { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= this.w || y >= this.h || !c) return; const i = (y * this.w + x) * 4; const [r, g, b] = rgb(c); this.d[i] = r; this.d[i + 1] = g; this.d[i + 2] = b; this.d[i + 3] = 255; }
  rect(x, y, w, h, c) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.px(i, j, c); }
  shade(x, y, k = [0.70, 0.72, 0.86]) { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; const i = (y * this.w + x) * 4; if (!this.d[i + 3]) return; for (let n = 0; n < 3; n++) this.d[i + n] = Math.min(255, Math.round(this.d[i + n] * k[n])); }
  tint(k) { for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) this.shade(x, y, k); }
  blit(s, ox, oy) { for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const i = (y * s.w + x) * 4; if (!s.d[i + 3]) continue; const X = x + ox, Y = y + oy; if (X < 0 || Y < 0 || X >= this.w || Y >= this.h) continue; s.d.copy(this.d, (Y * this.w + X) * 4, i, i + 4); } }
  map(rows, ox, oy, key, flip = false) { rows.forEach((r, y) => [...r].forEach((ch, x) => { if (key[ch]) this.px(ox + (flip ? r.length - 1 - x : x), oy + y, key[ch]); })); }
  up(k) { const o = new Img(this.w * k, this.h * k); for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) this.d.copy(o.d, (y * o.w + x) * 4, ((y / k | 0) * this.w + (x / k | 0)) * 4, ((y / k | 0) * this.w + (x / k | 0)) * 4 + 4); return o; }
  png(f) { const crcT = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; }); const crc = (b) => { let c = ~0; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return ~c >>> 0; }; const ch = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]); const l = Buffer.alloc(4), c = Buffer.alloc(4); l.writeUInt32BE(d.length); c.writeUInt32BE(crc(b)); return Buffer.concat([l, b, c]); }; const h = Buffer.alloc(13); h.writeUInt32BE(this.w, 0); h.writeUInt32BE(this.h, 4); h[8] = 8; h[9] = 6; const raw = Buffer.alloc((this.w * 4 + 1) * this.h); for (let y = 0; y < this.h; y++) this.d.copy(raw, y * (this.w * 4 + 1) + 1, y * this.w * 4, (y + 1) * this.w * 4); fs.writeFileSync(f, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), ch('IHDR', h), ch('IDAT', zlib.deflateSync(raw)), ch('IEND', Buffer.alloc(0))])); }
}
const hash = (x, y, s = 0) => { let h = (x * 374761393 + y * 668265263 + s * 1442695040) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
module.exports = { Img, hash };
