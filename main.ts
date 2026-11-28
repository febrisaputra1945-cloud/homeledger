// HomeLedger's hand-in program for best-household-budget-site-20261126-1457
// (Node 22, standard library only). The site lives in app/ as plain static
// files and its screenshots in screenshots/; this program copies both into
// the hand-in directory and writes dossier.json there with the vendored
// make.fun dossier library, exactly as the kit asks.
//
// Run it outside the grader with MAKEFUN_OUTPUT_DIR set:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Inside the grader /output is the target instead. The run is fully
// deterministic: the same app/ and screenshots/ always produce the same
// dossier bytes, so the grader's two runs agree.
//
// vendor/makefun-frontend.ts stays as the kit shipped it: the scorer
// rebuilds the dossier with its own copy and compares byte for byte.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outDir, { recursive: true });
cpSync(join(repoRoot, 'app'), join(outDir, 'app'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
if (!existsSync(join(repoRoot, 'screenshots'))) {
  // A site with no screenshots is an entry the scorer would refuse,
  // so fail here with a plain message instead of handing in a dossier
  // that lists none.
  throw new Error('screenshots/ is missing beside main.ts — take the shots first (see shots.json)');
}
cpSync(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });

// The gate's own caps, as the kit's reference states them: the dossier
// text holds at most 160 KiB, at most 4 screenshots of at most 256 KiB
// each, and app/ holds at most 993 files and directories and 16 MiB.
const dossierPath = join(outDir, 'dossier.json');
writeFileSync(
  dossierPath,
  buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);

// A one-line audit trail for a local run, so the hand-in can be checked
// without opening the dossier: what was copied and where it went.
const appFiles = readdirSync(join(outDir, 'app'), { recursive: true }).length;
const shots = readdirSync(join(outDir, 'screenshots'));
const shotBytes = shots.reduce(
  (n, f) => n + statSync(join(outDir, 'screenshots', f)).size,
  0,
);
console.log(
  `HomeLedger -> ${outDir} (${appFiles} app entries, ` +
    `${shots.length} screenshots, ${shotBytes} bytes, dossier ${dossierPath})`,
);
