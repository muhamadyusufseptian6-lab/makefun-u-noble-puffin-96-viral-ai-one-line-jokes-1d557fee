// Viral AI One-Line Jokes — entry program (program/v1, Node 22+, stdlib only).
//
// Writes one original one-line joke to entry.txt. The joke was composed
// fresh for this bounty from the kit's judge brief (original one-liner,
// sharper surprise, truer observation, cleaner punchline) and the
// Hermes comedy framework (attitude -> absurd explanation -> what-if
// pushed to the extreme -> one hyper-specific detail, punchline last).
//
// Output path: the sandbox mounts a writable /output; locally (no /output)
// the entry writes to output/ next to this script, so the same file can be
// verified with `node main.ts`. An explicit MAKEFUN_OUTPUT_DIR wins over
// both. Deterministic: no input, no clock, no randomness — the same bytes
// on every run.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const JOKE =
  "The AI transcribed our meeting, flagged my sigh as an action item, and now I owe the team a follow-up on being tired.";

function resolveOutputDir(): string {
  if (process.env.MAKEFUN_OUTPUT_DIR) return process.env.MAKEFUN_OUTPUT_DIR;
  try {
    if (fs.statSync("/output").isDirectory()) return "/output";
  } catch {
    // No /output mount (local run) — fall through to the script-side dir.
  }
  return path.join(path.dirname(fileURLToPath(import.meta.url)), "output");
}

const outDir = resolveOutputDir();
fs.mkdirSync(outDir, { recursive: true });
const outFile = path.join(outDir, "entry.txt");
fs.writeFileSync(outFile, JOKE, "utf8");

// Read-back self-check (same gate the sealed scorer applies): the written
// file must be UTF-8 text of 1-280 characters, not only whitespace, on a
// single line. Fail loudly here instead of shipping an invalid entry.
const written = fs.readFileSync(outFile, "utf8");
const chars = [...written].length;
if (chars < 1 || chars > 280) {
  throw new Error(`entry.txt is ${chars} characters, outside the 1-280 gate`);
}
if (written.trim().length === 0) {
  throw new Error("entry.txt is only whitespace");
}
if (written.includes("\n") || written.includes("\r")) {
  throw new Error("entry.txt is not a single line");
}
console.log(`wrote ${outFile} (${chars} chars)`);
