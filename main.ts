// main.ts — hands "Lentera Terakhir" in to make.fun.
// Copies game/ and screenshots/ from this repository to the output directory
// (/output in the grader, or $MAKEFUN_OUTPUT_DIR outside it) and writes
// /output/dossier.json with buildDossier from vendor/makefun-game.ts.
// Node 22 standard library only; nothing is installed, nothing is fetched.

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)));
const OUTPUT_DIR = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

// Never wipe a directory inside the repository: a typo in the output path
// must fail loudly instead of deleting the game it is meant to hand in.
if (OUTPUT_DIR === REPO_ROOT || OUTPUT_DIR.startsWith(REPO_ROOT + '/')) {
  throw new Error(`main.ts: refusing to use ${OUTPUT_DIR} as the output directory (inside the repository)`);
}

const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
} as const;

function copyTree(name: string): void {
  const from = join(REPO_ROOT, name);
  const to = join(OUTPUT_DIR, name);
  if (!existsSync(from)) throw new Error(`main.ts: ${name}/ is missing from the repository`);
  cpSync(from, to, { recursive: true });
}

function countFiles(dir: string): number {
  let n = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    n += entry.isDirectory() ? countFiles(join(dir, entry.name)) : 1;
  }
  return n;
}

function main(): void {
  rmSync(OUTPUT_DIR, { recursive: true, force: true });
  mkdirSync(OUTPUT_DIR, { recursive: true });
  copyTree('game');
  copyTree('screenshots');
  const dossier = buildDossier(OUTPUT_DIR, DOSSIER_CAPS);
  writeFileSync(join(OUTPUT_DIR, 'dossier.json'), dossier);
  // A short, deterministic summary: counts and bytes only, no timestamps,
  // so two runs print the same lines and write the same bytes.
  const gameFiles = countFiles(join(OUTPUT_DIR, 'game'));
  const shotFiles = readdirSync(join(OUTPUT_DIR, 'screenshots')).length;
  console.log(`lentera-terakhir: ${gameFiles} game files, ${shotFiles} screenshots, dossier ${dossier.length} bytes -> ${OUTPUT_DIR}`);
}

main();
