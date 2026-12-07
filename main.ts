// main.ts — the hand-in program for "Tilly's Way Home", a point-and-click
// night at a small aquarium: a keeper, an old sea turtle who remembers
// what you did, a corridor of moon jellies, and one small turtle to carry
// home before dawn. The game itself is the static files under game/
// (game/index.html and its ES modules — no library, no network, it plays
// offline in a desktop browser). This program copies game/ and
// screenshots/ to the output directory and writes dossier.json there with
// the vendored make.fun library, so the judge reads exactly what a player
// would open.
//
// Run it the way the grader does, or locally first:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Serve the game locally with `node serve.ts`, then http://localhost:8080.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The caps the scorer itself enforces (from the kit's gate): the dossier's
// text budget, at most four screenshots of at most 256 KiB each, and the
// game tree's size limits. Naming them here means a local run refuses
// anything the scorer would refuse, in the same words, before submission.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// A short, honest summary of what is being handed in, printed before the
// dossier is attempted: how many game files, how heavy they are, and which
// screenshots ride along (the first by name is the cover the judge sees).
function handInSummary(dir: string): string {
  let files = 0;
  let bytes = 0;
  const walk = (d: string): void => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, e.name);
      if (e.isDirectory()) walk(p);
      else { files += 1; bytes += statSync(p).size; }
    }
  };
  walk(join(dir, 'game'));
  const shots = existsSync(join(dir, 'screenshots'))
    ? readdirSync(join(dir, 'screenshots')).filter((n) => !n.startsWith('.')).sort()
    : [];
  return `main.ts: handing in ${files} game files (${bytes.toLocaleString('en-US')} bytes) and ${shots.length} screenshots [${shots.join(', ')}]`;
}

console.log(handInSummary(here));

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log('main.ts: dossier.json written — the night aquarium is ready for the judge.');
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // buildDossier refuses anything over a cap and says which one; surface
  // its words plainly and fail, so a local run catches what a submission
  // would have caught too late.
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}
