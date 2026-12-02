export interface CbrArchiveEntry {
  filename: string;
  data: Uint8Array;
}

const CRC_TABLE = new Uint32Array(256);
for (let i = 0; i < 256; i++) {
  let c = i;
  for (let k = 0; k < 8; k++) {
    c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  CRC_TABLE[i] = c >>> 0;
}

export function crc32(data: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < data.length; i++) {
    crc = CRC_TABLE[(crc ^ data[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function writeU16LE(buf: Uint8Array, offset: number, val: number): void {
  buf[offset] = val & 0xff;
  buf[offset + 1] = (val >>> 8) & 0xff;
}

function writeU32LE(buf: Uint8Array, offset: number, val: number): void {
  buf[offset] = val & 0xff;
  buf[offset + 1] = (val >>> 8) & 0xff;
  buf[offset + 2] = (val >>> 16) & 0xff;
  buf[offset + 3] = (val >>> 24) & 0xff;
}

/**
 * Builds an uncompressed ZIP comic book archive buffer (universally opened as .cbr/.cbz
 * by YACReader, CDisplayEx, Panels, Calibre, and standard unzip/zipfile readers).
 */
export function buildComicArchiveBuffer(entries: CbrArchiveEntry[]): Uint8Array {
  const encoder = new TextEncoder();
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];

  let offset = 0;
  // Standard MS-DOS time/date stamp (2026-06-01 12:00:00)
  const dosTime = 0x6000;
  const dosDate = 0x5cc1;

  for (const entry of entries) {
    const cleanName = entry.filename.replace(/^\/+/, '');
    const nameBytes = encoder.encode(cleanName);
    const size = entry.data.length;
    const crc = crc32(entry.data);

    // Local File Header (30 bytes + filename)
    const localHeader = new Uint8Array(30 + nameBytes.length);
    writeU32LE(localHeader, 0, 0x04034b50); // local header signature
    writeU16LE(localHeader, 4, 20); // version needed to extract (2.0)
    writeU16LE(localHeader, 6, 0x0800); // UTF-8 filename flag
    writeU16LE(localHeader, 8, 0); // compression method: 0 = STORE (optimal for JPEG/PNG)
    writeU16LE(localHeader, 10, dosTime);
    writeU16LE(localHeader, 12, dosDate);
    writeU32LE(localHeader, 14, crc);
    writeU32LE(localHeader, 18, size);
    writeU32LE(localHeader, 22, size);
    writeU16LE(localHeader, 26, nameBytes.length);
    writeU16LE(localHeader, 28, 0); // extra len
    localHeader.set(nameBytes, 30);

    localParts.push(localHeader, entry.data);

    // Central Directory Header (46 bytes + filename)
    const centralHeader = new Uint8Array(46 + nameBytes.length);
    writeU32LE(centralHeader, 0, 0x02014b50); // central header signature
    writeU16LE(centralHeader, 4, 20); // version made by
    writeU16LE(centralHeader, 6, 20); // version needed
    writeU16LE(centralHeader, 8, 0x0800); // UTF-8 flag
    writeU16LE(centralHeader, 10, 0); // method: STORE
    writeU16LE(centralHeader, 12, dosTime);
    writeU16LE(centralHeader, 14, dosDate);
    writeU32LE(centralHeader, 16, crc);
    writeU32LE(centralHeader, 20, size);
    writeU32LE(centralHeader, 24, size);
    writeU16LE(centralHeader, 28, nameBytes.length);
    writeU16LE(centralHeader, 30, 0); // extra len
    writeU16LE(centralHeader, 32, 0); // comment len
    writeU16LE(centralHeader, 34, 0); // disk number start
    writeU16LE(centralHeader, 36, 0); // internal attrs
    writeU32LE(centralHeader, 38, 0); // external attrs
    writeU32LE(centralHeader, 42, offset); // relative offset of local header
    centralHeader.set(nameBytes, 46);

    centralParts.push(centralHeader);
    offset += localHeader.length + size;
  }

  const centralDirSize = centralParts.reduce((acc, part) => acc + part.length, 0);

  // End of Central Directory Record (22 bytes)
  const eocd = new Uint8Array(22);
  writeU32LE(eocd, 0, 0x06054b50);
  writeU16LE(eocd, 4, 0);
  writeU16LE(eocd, 6, 0);
  writeU16LE(eocd, 8, entries.length);
  writeU16LE(eocd, 10, entries.length);
  writeU32LE(eocd, 12, centralDirSize);
  writeU32LE(eocd, 16, offset);
  writeU16LE(eocd, 20, 0);

  const totalSize = offset + centralDirSize + eocd.length;
  const result = new Uint8Array(totalSize);
  let cursor = 0;

  for (const part of localParts) {
    result.set(part, cursor);
    cursor += part.length;
  }
  for (const part of centralParts) {
    result.set(part, cursor);
    cursor += part.length;
  }
  result.set(eocd, cursor);

  return result;
}

function escapeXml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function buildComicInfoXml(opts: {
  series: string;
  title: string;
  volume?: number;
  pageCount: number;
  summary: string;
}): string {
  return `<?xml version="1.0" encoding="utf-8"?>
<ComicInfo xmlns:xsd="http://www.w3.org/2001/XMLSchema" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <Title>${escapeXml(opts.title)}</Title>
  <Series>${escapeXml(opts.series)}</Series>${
    opts.volume !== undefined ? `\n  <Volume>${opts.volume}</Volume>` : ''
  }
  <Summary>${escapeXml(opts.summary)}</Summary>
  <PageCount>${opts.pageCount}</PageCount>
  <LanguageISO>en</LanguageISO>
  <Manga>No</Manga>
</ComicInfo>
`;
}

export function sanitizeSlug(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 40) || 'page';
}
