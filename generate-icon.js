// Generates icon.png - a 256x256 orange-red circle on transparent background
const zlib = require('zlib');
const fs = require('fs');

const SIZE = 256;
const cx = SIZE / 2, cy = SIZE / 2, r = SIZE / 2 - 4;

// Build raw pixel data with filter bytes (filter type 0 = None for each row)
const rawData = Buffer.alloc(SIZE * (1 + SIZE * 4)); // 1 filter byte per row + RGBA pixels
for (let y = 0; y < SIZE; y++) {
  const rowOff = y * (1 + SIZE * 4);
  rawData[rowOff] = 0; // filter: None
  for (let x = 0; x < SIZE; x++) {
    const i = rowOff + 1 + x * 4;
    const dist = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2);
    if (dist <= r) {
      rawData[i] = 233;     // R
      rawData[i + 1] = 69;  // G
      rawData[i + 2] = 96;  // B
      rawData[i + 3] = 255; // A
    } else {
      rawData[i] = 0; rawData[i + 1] = 0; rawData[i + 2] = 0; rawData[i + 3] = 0;
    }
  }
}

const compressed = zlib.deflateSync(rawData);

function crc32(buf) {
  let c;
  const table = [];
  for (let n = 0; n < 256; n++) {
    c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
    table[n] = c;
  }
  c = 0xFFFFFFFF;
  for (let i = 0; i < buf.length; i++) c = table[(c ^ buf[i]) & 0xFF] ^ (c >>> 8);
  return (c ^ 0xFFFFFFFF) >>> 0;
}

function makeChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeAndData = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crcData = Buffer.concat([typeAndData]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(crcData), 0);
  return Buffer.concat([len, crcData, crc]);
}

// IHDR
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(SIZE, 0);   // width
ihdr.writeUInt32BE(SIZE, 4);   // height
ihdr[8] = 8;                    // bit depth
ihdr[9] = 6;                    // color type: RGBA
ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;

const png = Buffer.concat([
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), // PNG signature
  makeChunk('IHDR', ihdr),
  makeChunk('IDAT', compressed),
  makeChunk('IEND', Buffer.alloc(0)),
]);

fs.writeFileSync('icon.png', png);
console.log('icon.png generated (' + SIZE + 'x' + SIZE + ')');
