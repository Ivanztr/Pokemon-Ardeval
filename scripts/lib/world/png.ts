/**
 * Encodeur PNG minimal (RGBA 8 bits, sans entrelacement), pour écrire les jeux de tuiles
 * sans dépendance. Le résultat est déterministe : mêmes pixels, mêmes octets.
 * Lecteur PNG : couleurs RVB, RVBA ou palette de 1 à 8 bits (sprites de data-src/sprites).
 */
import { readFileSync } from 'node:fs';
import { deflateSync, inflateSync } from 'node:zlib';

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (const b of bytes) c = (CRC_TABLE[(c ^ b) & 0xff] ?? 0) ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Uint8Array): Buffer {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const typeAndData = Buffer.concat([Buffer.from(type, 'ascii'), Buffer.from(data)]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(typeAndData));
  return Buffer.concat([length, typeAndData, crc]);
}

/** Image RGBA : 4 octets par pixel, ligne par ligne. */
export class RgbaImage {
  readonly data: Uint8Array;

  constructor(
    readonly width: number,
    readonly height: number,
  ) {
    this.data = new Uint8Array(width * height * 4);
  }

  set(x: number, y: number, rgba: readonly [number, number, number, number]): void {
    if (x < 0 || y < 0 || x >= this.width || y >= this.height) return;
    const i = (y * this.width + x) * 4;
    this.data[i] = rgba[0];
    this.data[i + 1] = rgba[1];
    this.data[i + 2] = rgba[2];
    this.data[i + 3] = rgba[3];
  }

  toPng(): Buffer {
    const header = Buffer.alloc(13);
    header.writeUInt32BE(this.width, 0);
    header.writeUInt32BE(this.height, 4);
    header[8] = 8; // 8 bits par canal
    header[9] = 6; // RGBA
    header[10] = 0;
    header[11] = 0;
    header[12] = 0;
    const stride = this.width * 4;
    const raw = Buffer.alloc((stride + 1) * this.height);
    for (let y = 0; y < this.height; y++) {
      raw[y * (stride + 1)] = 0; // filtre « aucun »
      raw.set(this.data.subarray(y * stride, (y + 1) * stride), y * (stride + 1) + 1);
    }
    return Buffer.concat([
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
      chunk('IHDR', header),
      chunk('IDAT', deflateSync(raw, { level: 9 })),
      chunk('IEND', new Uint8Array(0)),
    ]);
  }
}

export interface PngPixels {
  width: number;
  height: number;
  /** RGBA, 4 octets par pixel. */
  data: Uint8Array;
}

/** Lit un PNG non entrelacé : RVB ou RVBA sur 8 bits, ou palette de 1, 2, 4 ou 8 bits. */
export function readPng(source: string | Uint8Array): PngPixels {
  const buf = typeof source === 'string' ? readFileSync(source) : Buffer.from(source);
  let width = 0;
  let height = 0;
  let depth = 8;
  let channels = 4;
  let indexed = false;
  let palette: Uint8Array = new Uint8Array(0);
  let alpha: Uint8Array = new Uint8Array(0);
  const parts: Buffer[] = [];
  for (let p = 8; p < buf.length; ) {
    const size = buf.readUInt32BE(p);
    const type = buf.toString('latin1', p + 4, p + 8);
    const body = buf.subarray(p + 8, p + 8 + size);
    if (type === 'IHDR') {
      width = body.readUInt32BE(0);
      height = body.readUInt32BE(4);
      depth = body[8]!;
      const color = body[9]!;
      indexed = color === 3;
      if ((!indexed && depth !== 8) || ![2, 3, 6].includes(color) || body[12] !== 0) throw new Error('Format PNG non pris en charge');
      channels = color === 6 ? 4 : color === 2 ? 3 : 1;
    } else if (type === 'PLTE') palette = Uint8Array.from(body);
    else if (type === 'tRNS') alpha = Uint8Array.from(body);
    else if (type === 'IDAT') parts.push(body);
    p += size + 12;
  }
  const raw = inflateSync(Buffer.concat(parts));
  const stride = Math.ceil((width * channels * depth) / 8);
  const step = Math.max(1, (channels * depth) >> 3);
  const lines = new Uint8Array(stride * height);
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)]!;
    for (let i = 0; i < stride; i++) {
      const a = i >= step ? lines[y * stride + i - step]! : 0;
      const b = y > 0 ? lines[(y - 1) * stride + i]! : 0;
      const c = i >= step && y > 0 ? lines[(y - 1) * stride + i - step]! : 0;
      const [pa, pb, pc] = [Math.abs(b - c), Math.abs(a - c), Math.abs(a + b - 2 * c)];
      const add = [0, a, b, (a + b) >> 1, pa <= pb && pa <= pc ? a : pb <= pc ? b : c][filter]!;
      lines[y * stride + i] = raw[y * (stride + 1) + 1 + i]! + add;
    }
  }
  const data = new Uint8Array(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const to = (y * width + x) * 4;
      if (indexed) {
        const bit = x * depth;
        const index = (lines[y * stride + (bit >> 3)]! >> (8 - depth - (bit & 7))) & ((1 << depth) - 1);
        for (let k = 0; k < 3; k++) data[to + k] = palette[index * 3 + k] ?? 0;
        data[to + 3] = alpha[index] ?? 255;
      } else {
        for (let k = 0; k < 4; k++) data[to + k] = k < channels ? lines[y * stride + x * channels + k]! : 255;
      }
    }
  }
  return { width, height, data };
}
