// Lullock — entrypoint for make.fun (Node 22, standard library only).
// Hands the game in: copies game/ and screenshots/ from this repository
// into the output directory and writes dossier.json with buildDossier
// from vendor/makefun-game.ts, the dossier house's library, unchanged.
//
// The grader mounts /output as a volume, so this program never removes
// the output directory itself: it creates it when missing and clears
// its contents one entry at a time. Outside the grader,
// MAKEFUN_OUTPUT_DIR stands in for /output.

import { buildDossier } from "./vendor/makefun-game.ts";
import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

function clearOutputContents(dir: string): void {
  mkdirSync(dir, { recursive: true });
  for (const entry of readdirSync(dir)) {
    rmSync(join(dir, entry), { recursive: true, force: true });
  }
}

function main(): void {
  const gameDir = join(repoRoot, "game");
  const shotsDir = join(repoRoot, "screenshots");
  if (!existsSync(gameDir)) {
    throw new Error("main.ts: game/ is missing from the repository");
  }
  if (!existsSync(shotsDir)) {
    throw new Error("main.ts: screenshots/ is missing from the repository");
  }

  clearOutputContents(outputDir);
  cpSync(gameDir, join(outputDir, "game"), { recursive: true });
  cpSync(shotsDir, join(outputDir, "screenshots"), { recursive: true });

  // The caps are the gate's own: the dossier text cap, the screenshot
  // caps, and the game tree caps, so this fails where the scorer would.
  const dossier = buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  });
  writeFileSync(join(outputDir, "dossier.json"), dossier);
  console.log("Lullock handed in: game, screenshots and dossier.json are in " + outputDir);
}

main();
