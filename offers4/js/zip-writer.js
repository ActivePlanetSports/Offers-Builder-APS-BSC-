// zip-writer.js — минимальный ZIP-архив без сжатия (STORE): картинки и так сжаты, сторонние библиотеки не нужны

const ZIP_CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
    table[n] = c >>> 0;
  }
  return table;
})();

function zipCrc32(bytes) {
  let c = 0xFFFFFFFF;
  for (let i = 0; i < bytes.length; i++) c = ZIP_CRC_TABLE[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
  return (c ^ 0xFFFFFFFF) >>> 0;
}

function zipDosStamp(d) {
  return {
    date: ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate(),
    time: (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1),
  };
}

class ZipWriter {
  constructor() { this.files = []; }

  // path — путь внутри архива (с папками через /), bytes — Uint8Array
  add(path, bytes) {
    this.files.push({ name: new TextEncoder().encode(path), bytes, crc: zipCrc32(bytes) });
  }

  localHeader(f, stamp) {
    const buf = new Uint8Array(30 + f.name.length);
    const dv  = new DataView(buf.buffer);
    dv.setUint32(0, 0x04034b50, true);
    dv.setUint16(4, 20, true);
    dv.setUint16(6, 0x0800, true);        // имена в UTF-8
    dv.setUint16(10, stamp.time, true);
    dv.setUint16(12, stamp.date, true);
    dv.setUint32(14, f.crc, true);
    dv.setUint32(18, f.bytes.length, true);
    dv.setUint32(22, f.bytes.length, true);
    dv.setUint16(26, f.name.length, true);
    buf.set(f.name, 30);
    return buf;
  }

  centralHeader(f, stamp, offset) {
    const buf = new Uint8Array(46 + f.name.length);
    const dv  = new DataView(buf.buffer);
    dv.setUint32(0, 0x02014b50, true);
    dv.setUint16(4, 20, true);
    dv.setUint16(6, 20, true);
    dv.setUint16(8, 0x0800, true);
    dv.setUint16(12, stamp.time, true);
    dv.setUint16(14, stamp.date, true);
    dv.setUint32(16, f.crc, true);
    dv.setUint32(20, f.bytes.length, true);
    dv.setUint32(24, f.bytes.length, true);
    dv.setUint16(28, f.name.length, true);
    dv.setUint32(42, offset, true);
    buf.set(f.name, 46);
    return buf;
  }

  build() {
    const stamp   = zipDosStamp(new Date());
    const parts   = [];
    const central = [];
    let offset = 0;

    this.files.forEach(f => {
      const local = this.localHeader(f, stamp);
      parts.push(local, f.bytes);
      central.push(this.centralHeader(f, stamp, offset));
      offset += local.length + f.bytes.length;
    });

    const centralSize = central.reduce((sum, c) => sum + c.length, 0);
    const end = new Uint8Array(22);
    const dv  = new DataView(end.buffer);
    dv.setUint32(0, 0x06054b50, true);
    dv.setUint16(8, this.files.length, true);
    dv.setUint16(10, this.files.length, true);
    dv.setUint32(12, centralSize, true);
    dv.setUint32(16, offset, true);

    return new Blob([...parts, ...central, end], { type: 'application/zip' });
  }
}
