// main.ts — hand-in program: copies game/ + screenshots/ to the output dir
// and writes dossier.json with the kit's buildDossier. Node 22, stdlib only.
import { cpSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

mkdirSync(outDir, { recursive: true });
cpSync(join(repoRoot, "game"), join(outDir, "game"), { recursive: true });
cpSync(join(repoRoot, "screenshots"), join(outDir, "screenshots"), { recursive: true });

const dossier = buildDossier(repoRoot, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
});
writeFileSync(join(outDir, "dossier.json"), dossier);
console.log("REMPAH RAYA handed in: game/, screenshots/, dossier.json (" + dossier.length + " bytes) -> " + outDir);
