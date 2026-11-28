// Take HomeLedger's screenshots: headless Chromium against the local
// server, then JPEG-encode each shot (quality 82, stepping down if a shot
// is still over the 256 KiB gate). Reads shots.json for the views.
// Usage: node take-shots.js [--port 8080]  (serve.ts must already run)
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const args = process.argv.slice(2);
const portIdx = args.indexOf('--port');
const port = portIdx === -1 ? 8080 : Number(args[portIdx + 1]);
const CHS = '/home/hatch/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell';
const shots = JSON.parse(readFileSync(join(here, 'shots.json'), 'utf8'));
const shotsDir = join(here, 'screenshots');
mkdirSync(shotsDir, { recursive: true });

const convertPy = `
import sys
from PIL import Image
src, dst, quality = sys.argv[1], sys.argv[2], int(sys.argv[3])
im = Image.open(src).convert('RGB')
im.save(dst, 'JPEG', quality=quality, optimize=True)
print(dst, im.size)
`;

for (const shot of shots) {
  const png = join('/tmp', `homeledger-${shot.file}.png`);
  const url = `http://localhost:${port}/${shot.path.replace(/^#/, '#')}`;
  execFileSync(CHS, [
    '--no-sandbox', '--disable-gpu', '--hide-scrollbars',
    `--window-size=${shot.viewport.width},${shot.viewport.height}`,
    '--virtual-time-budget=6000',
    `--screenshot=${png}`, url,
  ], { stdio: 'pipe', timeout: 60000 });
  const out = join(shotsDir, shot.file);
  // Start at quality 82; step down until the file fits the 256 KiB gate.
  for (const q of [82, 74, 66, 58]) {
    execFileSync('python3', ['-c', convertPy, png, out, String(q)], { stdio: 'pipe', timeout: 60000 });
    const size = readFileSync(out).length;
    console.log(`${shot.file}: ${shot.viewport.width}x${shot.viewport.height} ${shot.path} -> ${size} bytes (quality ${q})`);
    if (size <= 256 * 1024) break;
  }
  const finalSize = readFileSync(out).length;
  if (finalSize > 256 * 1024) throw new Error(`${shot.file} still ${finalSize} bytes, over the 256 KiB gate`);
}
console.log('all screenshots taken');
