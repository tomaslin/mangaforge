import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  buildComicArchiveBuffer,
  buildComicInfoXml,
  crc32,
  sanitizeSlug,
} from './cbrArchive';

test('crc32 matches IEEE 802.3 standard test vector', () => {
  const bytes = new TextEncoder().encode('123456789');
  assert.equal(crc32(bytes), 0xcbf43926);
});

test('buildComicInfoXml escapes XML special characters cleanly', () => {
  const xml = buildComicInfoXml({
    series: 'The Seven Blades & Drunken Heaven',
    title: 'Vol 1 <Test>',
    volume: 1,
    pageCount: 32,
    summary: 'A "silk-punk" wuxia clash.',
  });
  assert.match(xml, /The Seven Blades &amp; Drunken Heaven/);
  assert.match(xml, /Vol 1 &lt;Test&gt;/);
  assert.match(xml, /<Volume>1<\/Volume>/);
  assert.match(xml, /<PageCount>32<\/PageCount>/);
});

test('sanitizeSlug produces clean filesystem-safe filenames', () => {
  assert.equal(sanitizeSlug("Heaven's Fang: Kinetic Disarm"), 'heaven_s_fang_kinetic_disarm');
});

test('buildComicArchiveBuffer writes a valid ZIP/CBR readable by python3 zipfile', () => {
  const xml = buildComicInfoXml({
    series: 'The Seven Blades of Drunken Heaven',
    title: 'Vol 01: The Drunken Nobody',
    volume: 1,
    pageCount: 2,
    summary: 'Unit test archive',
  });
  const payload = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3, 4]);
  const archive = buildComicArchiveBuffer([
    { filename: 'ComicInfo.xml', data: new TextEncoder().encode(xml) },
    { filename: 'Vol01_P01_eight_cups.jpg', data: payload },
  ]);

  // Verify ZIP magic bytes
  assert.equal(archive[0], 0x50);
  assert.equal(archive[1], 0x4b);
  assert.equal(archive[2], 0x03);
  assert.equal(archive[3], 0x04);

  const tmpFile = path.join(os.tmpdir(), `test_comic_${Date.now()}.cbr`);
  fs.writeFileSync(tmpFile, archive);
  try {
    const out = execFileSync(
      'python3',
      [
        '-c',
        `import zipfile, sys
with zipfile.ZipFile(sys.argv[1], 'r') as zf:
  bad = zf.testzip()
  assert bad is None, f"Corrupt entry: {bad}"
  print(",".join(zf.namelist()))`,
        tmpFile,
      ],
      { encoding: 'utf-8' }
    ).trim();
    assert.equal(out, 'ComicInfo.xml,Vol01_P01_eight_cups.jpg');
  } finally {
    if (fs.existsSync(tmpFile)) fs.unlinkSync(tmpFile);
  }
});
