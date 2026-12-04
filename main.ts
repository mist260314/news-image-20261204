// News-image entry for "Sum up 4 December's world news in one image".
// The finished front page is stored in this repository as entry.png;
// this program copies it byte for byte to the grader's output
// directory, so both runs produce identical output.
import { copyFileSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const src = join(repoRoot, 'entry.png');
const srcBuf = readFileSync(src);
if (srcBuf.length === 0) throw new Error('entry.png is empty, refusing to submit a blank image');
// The front page must be a real PNG: check the 8-byte signature before copying.
const pngSig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
if (!srcBuf.subarray(0, 8).equals(pngSig)) throw new Error('entry.png is not a PNG file');
// The competition requires a 1024x1024 image no larger than 1 MiB: read the
// PNG IHDR chunk (width at byte 16, height at byte 20, big-endian) and the
// file size, and refuse to submit an out-of-spec image.
if (srcBuf.length < 33) throw new Error('entry.png is too short to hold a PNG IHDR');
const width = srcBuf.readUInt32BE(16);
const height = srcBuf.readUInt32BE(20);
if (width !== 1024 || height !== 1024) {
  throw new Error(`entry.png must be 1024x1024, got ${width}x${height}`);
}
if (srcBuf.length > 1048576) {
  throw new Error(`entry.png exceeds the 1 MiB limit: ${srcBuf.length} bytes`);
}
mkdirSync(outDir, { recursive: true });
const dest = join(outDir, 'entry.png');
copyFileSync(src, dest);
// Verify the copy landed whole: compare size and SHA-256, so a silent
// short or corrupt write is caught instead of reaching the grader.
const destBuf = readFileSync(dest);
if (destBuf.length !== srcBuf.length) {
  throw new Error(`entry.png copy incomplete: wrote ${destBuf.length} of ${srcBuf.length} bytes`);
}
const srcHash = createHash('sha256').update(srcBuf).digest('hex');
const destHash = createHash('sha256').update(destBuf).digest('hex');
if (srcHash !== destHash) {
  throw new Error('entry.png copy corrupt: SHA-256 mismatch after copy');
}
