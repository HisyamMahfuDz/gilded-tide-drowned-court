// Gilded Tide — program/v1 entrypoint.
// Copies game/ and screenshots/ from this repository into the output
// directory and writes the dossier with the kit's own buildDossier, so the
// dossier the judge reads is byte-identical to what the scorer rebuilds.
// Deterministic: same repository in, same bytes out, every run.
import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.argv[2] ?? "/output";

for (const part of ["game", "screenshots"]) {
  const from = join(here, part);
  if (!existsSync(from)) throw new Error(`missing ${part}/ next to main.ts`);
  mkdirSync(join(outDir, part), { recursive: true });
  cpSync(from, join(outDir, part), { recursive: true });
}

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(outDir, "dossier.json"), dossier);
console.log(`gilded-tide: dossier.json ${dossier.length} bytes -> ${outDir}`);
