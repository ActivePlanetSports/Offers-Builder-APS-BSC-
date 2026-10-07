// zip-reader.js — чтение ZIP без сжатия (STORE), такого же, как делает zip-writer.js

const ZIP_EOCD_SIG    = 0x06054b50;
const ZIP_CENTRAL_SIG = 0x02014b50;
const ZIP_LOCAL_SIG   = 0x04034b50;

// Возвращает Map: путь внутри архива -> Uint8Array
function readZip(buffer) {
  const bytes = new Uint8Array(buffer);
  const view  = new DataView(buffer);
  let eocd = -1;
  for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65557); i--) {
    if (view.getUint32(i, true) === ZIP_EOCD_SIG) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error('Это не ZIP-архив');

  const count = view.getUint16(eocd + 10, true);
  let pos = view.getUint32(eocd + 16, true);
  const files = new Map();
  const decoder = new TextDecoder('utf-8');

  for (let n = 0; n < count; n++) {
    if (view.getUint32(pos, true) !== ZIP_CENTRAL_SIG) throw new Error('Архив повреждён');
    const method  = view.getUint16(pos + 10, true);
    const size    = view.getUint32(pos + 20, true);
    const nameLen = view.getUint16(pos + 28, true);
    const extra   = view.getUint16(pos + 30, true);
    const comment = view.getUint16(pos + 32, true);
    const offset  = view.getUint32(pos + 42, true);
    const name    = decoder.decode(bytes.subarray(pos + 46, pos + 46 + nameLen));
    pos += 46 + nameLen + extra + comment;

    if (name.endsWith('/')) continue;
    if (method !== 0) throw new Error('Архив со сжатием не поддерживается (нужен бэкап с этого сайта)');
    if (view.getUint32(offset, true) !== ZIP_LOCAL_SIG) throw new Error('Архив повреждён');
    const start = offset + 30 + view.getUint16(offset + 26, true) + view.getUint16(offset + 28, true);
    files.set(name, bytes.subarray(start, start + size));
  }
  return files;
}
