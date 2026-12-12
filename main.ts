// Belldeep hand-in program (Node 22, standard library only).
//
// The entry is the static game in game/ plus the screenshots in screenshots/.
// This program copies both folders into the output directory — /output in the
// grader, or wherever MAKEFUN_OUTPUT_DIR points locally — and writes
// dossier.json there using the kit library in vendor/makefun-game.ts, which is
// the same code the scorer rebuilds the dossier with. Running it twice writes
// the same bytes twice: copies are plain file copies and the dossier builder
// is deterministic.
//
// Local check:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Caps mirror the scorer's: they only refuse an entry the scorer would refuse
// anyway (too many or too-large screenshots, an oversized game tree), and the
// text cap shapes how much source the dossier carries.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyIntoOutput(folder: string): void {
  const from = join(repoRoot, folder);
  const to = join(outputDir, folder);
  mkdirSync(to, { recursive: true });
  if (existsSync(from)) {
    cpSync(from, to, { recursive: true });
  }
}

// Fail early with a readable message if the entry is not laid out as expected,
// rather than handing the dossier builder a tree it can only refuse.
if (!existsSync(join(repoRoot, 'game', 'index.html'))) {
  console.error('Belldeep: game/index.html is missing — nothing to hand in.');
  process.exit(1);
}

mkdirSync(outputDir, { recursive: true });
copyIntoOutput('game');
copyIntoOutput('screenshots');

try {
  const dossier = buildDossier(outputDir, caps);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log(`Belldeep: wrote game/, screenshots/ and dossier.json (${dossier.length} bytes) to ${outputDir}`);
} catch (err) {
  console.error(`Belldeep: dossier refused — ${err instanceof Error ? err.message : String(err)}`);
  process.exitCode = 1;
}
