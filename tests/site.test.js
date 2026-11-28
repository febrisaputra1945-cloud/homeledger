// Tests for the site as a hand-in: it must run offline (no network
// reference anywhere in app/), its screenshots must be real renders in
// the kit's limits, app/ must fit the gate, and the hand-in program must
// write the same dossier bytes on two fresh runs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = fileURLToPath(new URL('..', import.meta.url));
const appDir = join(repoRoot, 'app');
const shotsDir = join(repoRoot, 'screenshots');

function walk(dir, out = []) {
  for (const name of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, name.name);
    if (name.isDirectory()) walk(p, out);
    else if (name.isFile()) out.push(p);
  }
  return out;
}

// JPEG dimensions from the SOF marker (no image library needed).
function jpegSize(buf) {
  assert.equal(buf[0], 0xff, 'JPEG starts with FF');
  assert.equal(buf[1], 0xd8, 'JPEG starts with D8');
  let off = 2;
  while (off < buf.length - 1) {
    if (buf[off] !== 0xff) { off += 1; continue; }
    const marker = buf[off + 1];
    if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) { off += 2; continue; }
    const len = buf.readUInt16BE(off + 2);
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      const height = buf.readUInt16BE(off + 5);
      const width = buf.readUInt16BE(off + 7);
      return { width, height };
    }
    off += 2 + len;
  }
  throw new Error('no SOF marker found in JPEG');
}

function pngSize(buf) {
  assert.equal(buf.readUInt32BE(0), 0x89504e47, 'PNG signature');
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

test('app/ has no network reference: every script, style and image is local', () => {
  const files = walk(appDir);
  assert.ok(files.length >= 6, `app/ holds the site files (got ${files.length})`);
  const bad = [];
  for (const f of files) {
    const text = readFileSync(f, 'utf8');
    for (const m of text.matchAll(/https?:\/\/[^\s"'<>)]+/g)) bad.push(`${f}: ${m[0]}`);
    for (const m of text.matchAll(/(?:src|href)\s*=\s*["']\/\//g)) bad.push(`${f}: protocol-relative ${m[0]}`);
    for (const m of text.matchAll(/import\s*\(\s*['"]https?:/g)) bad.push(`${f}: remote import ${m[0]}`);
  }
  assert.deepEqual(bad, [], 'no absolute or remote URL in app/');
});

test('app/index.html loads only its own files', () => {
  const html = readFileSync(join(appDir, 'index.html'), 'utf8');
  assert.match(html, /href="style\.css"/);
  assert.match(html, /src="main\.js"/);
  assert.doesNotMatch(html, /https?:\/\//);
  const size = statSync(join(appDir, 'index.html')).size;
  assert.ok(size <= 1024 * 1024, `index.html ${size} bytes, max 1 MiB`);
});

test('app/ fits the gate: at most 993 files and 16 MiB', () => {
  const files = walk(appDir);
  const bytes = files.reduce((s, f) => s + statSync(f).size, 0);
  assert.ok(files.length <= 993, `${files.length} files`);
  assert.ok(bytes <= 16 * 1024 * 1024, `${bytes} bytes`);
});

test('all app modules parse (node --check on every .js)', () => {
  const files = walk(appDir).filter((f) => f.endsWith('.js'));
  assert.ok(files.length >= 5, `site modules present (got ${files.length})`);
  for (const f of files) execFileSync('node', ['--check', f], { stdio: 'pipe' });
});

test('screenshots: 3 to 4 real renders, each a whole JPEG or PNG within limits', () => {
  assert.ok(existsSync(shotsDir), 'screenshots/ exists beside main.ts');
  const shots = readdirSync(shotsDir).filter((f) => !f.startsWith('.')).sort();
  assert.ok(shots.length >= 3 && shots.length <= 4, `${shots.length} screenshots`);
  for (const name of shots) {
    assert.match(name, /^[A-Za-z0-9._-]{1,128}$/, `name ${name} is gate-safe`);
    const buf = readFileSync(join(shotsDir, name));
    assert.ok(buf.length <= 256 * 1024, `${name} is ${buf.length} bytes, max 256 KiB`);
    const isJpeg = buf[0] === 0xff && buf[1] === 0xd8;
    const isPng = buf.readUInt32BE(0) === 0x89504e47;
    assert.ok(isJpeg || isPng, `${name} is a whole PNG or JPEG`);
    const { width, height } = isJpeg ? jpegSize(buf) : pngSize(buf);
    const long = Math.max(width, height);
    const short = Math.min(width, height);
    assert.ok(long <= 1280, `${name} long side ${long}, max 1280`);
    assert.ok(short >= 360, `${name} short side ${short}, min 360`);
  }
});

test('at least one screenshot is a phone view', () => {
  const shots = readdirSync(shotsDir).filter((f) => !f.startsWith('.')).sort();
  const phone = shots.filter((name) => {
    const buf = readFileSync(join(shotsDir, name));
    const isJpeg = buf[0] === 0xff && buf[1] === 0xd8;
    const { width, height } = isJpeg ? jpegSize(buf) : pngSize(buf);
    return Math.min(width, height) <= 500 && width < height;
  });
  assert.ok(phone.length >= 1, 'one screenshot is a portrait phone view');
});

test('main.ts runs twice to fresh dirs and writes byte-identical dossier.json', () => {
  const runs = [];
  for (let n = 0; n < 2; n++) {
    const outDir = mkdtempSync(join(tmpdir(), `homeledger-run${n + 1}-`));
    try {
      execFileSync('node', ['main.ts'], { cwd: repoRoot, env: { ...process.env, MAKEFUN_OUTPUT_DIR: outDir }, stdio: 'pipe', timeout: 60000 });
      const dossier = join(outDir, 'dossier.json');
      assert.ok(existsSync(dossier), `run ${n + 1} wrote dossier.json`);
      runs.push(readFileSync(dossier));
      const dossierJson = JSON.parse(runs[n].toString('utf8'));
      assert.equal(dossierJson.schema, 'makefun/dossier/v1');
      assert.ok(Array.isArray(dossierJson.images) && dossierJson.images.length >= 3 && dossierJson.images.length <= 4);
      assert.ok(Number.isInteger(dossierJson.cover) && dossierJson.cover >= 0 && dossierJson.cover < dossierJson.images.length);
      assert.ok(typeof dossierJson.text === 'string' && dossierJson.text.length > 0);
      assert.ok(Buffer.byteLength(dossierJson.text, 'utf8') <= 163840, 'dossier text within 160 KiB');
    } finally {
      rmSync(outDir, { recursive: true, force: true });
    }
  }
  assert.ok(runs[0].equals(runs[1]), `two runs differ (${runs[0].length} vs ${runs[1].length} bytes)`);
  assert.ok(runs[0].length <= 1.5 * 1024 * 1024, `dossier ${runs[0].length} bytes, max 1.5 MiB`);
});
