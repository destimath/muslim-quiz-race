/**
 * Dependency-free PNG icon generator (192 & 512) so the PWA is installable
 * on platforms that don't accept SVG manifest icons. Draws the app mark
 * (emerald rounded square, white crescent, gold star) with plain pixel math
 * and encodes a valid PNG using node's built-in zlib.
 */
import { deflateSync } from "node:zlib";
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const outDir = join(here, "..", "public", "icons");
mkdirSync(outDir, { recursive: true });

function crc32(buf) {
  let table = crc32.table;
  if (!table) {
    table = crc32.table = new Int32Array(256).map((_, n) => {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      return c;
    });
  }
  let crc = -1;
  for (const b of buf) crc = (crc >>> 8) ^ table[(crc ^ b) & 0xff];
  return (crc ^ -1) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}

function encodePng(size, pixels /* RGBA Uint8Array */) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  const raw = Buffer.alloc(size * (size * 4 + 1));
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0; // filter none
    pixels
      .subarray(y * size * 4, (y + 1) * size * 4)
      .forEach((v, i) => (raw[y * (size * 4 + 1) + 1 + i] = v));
  }
  return Buffer.concat([
    sig,
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

function draw(size) {
  const px = new Uint8Array(size * size * 4);
  const S = size;
  const set = (x, y, r, g, b, a = 255) => {
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    const i = (y * S + x) * 4;
    const alpha = a / 255;
    px[i] = px[i] * (1 - alpha) + r * alpha;
    px[i + 1] = px[i + 1] * (1 - alpha) + g * alpha;
    px[i + 2] = px[i + 2] * (1 - alpha) + b * alpha;
    px[i + 3] = Math.max(px[i + 3], a);
  };

  const radius = S * 0.22;
  const inRounded = (x, y) => {
    const nx = Math.max(radius - x, x - (S - 1 - radius), 0);
    const ny = Math.max(radius - y, y - (S - 1 - radius), 0);
    return nx * nx + ny * ny <= radius * radius;
  };

  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      if (!inRounded(x, y)) continue;
      // vertical emerald gradient
      const t = y / S;
      set(x, y, 16 + (4 - 16) * t, 185 + (120 - 185) * t, 129 + (87 - 129) * t);
    }
  }

  // crescent: big white circle minus offset circle
  const cx = S * 0.5,
    cy = S * 0.42,
    R = S * 0.26;
  const hx = S * 0.58,
    hy = S * 0.38,
    hR = S * 0.22;
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const d1 = (x - cx) ** 2 + (y - cy) ** 2 <= R * R;
      const d2 = (x - hx) ** 2 + (y - hy) ** 2 <= hR * hR;
      if (d1 && !d2 && inRounded(x, y)) set(x, y, 255, 255, 255, 235);
    }
  }

  // 5-point gold star
  const sx = S * 0.62,
    sy = S * 0.55,
    outer = S * 0.13,
    inner = outer * 0.45;
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const ang = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 === 0 ? outer : inner;
    pts.push([sx + r * Math.cos(ang), sy + r * Math.sin(ang)]);
  }
  const inPoly = (x, y) => {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [xi, yi] = pts[i],
        [xj, yj] = pts[j];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi)
        inside = !inside;
    }
    return inside;
  };
  const bound = Math.ceil(outer) + 2;
  for (let y = Math.floor(sy - bound); y < sy + bound; y++) {
    for (let x = Math.floor(sx - bound); x < sx + bound; x++) {
      if (inPoly(x, y) && inRounded(x, y)) set(x, y, 251, 191, 36);
    }
  }

  return px;
}

for (const size of [192, 512]) {
  const png = encodePng(size, draw(size));
  writeFileSync(join(outDir, `icon-${size}.png`), png);
  console.log(`icons/icon-${size}.png (${png.length} bytes)`);
}
