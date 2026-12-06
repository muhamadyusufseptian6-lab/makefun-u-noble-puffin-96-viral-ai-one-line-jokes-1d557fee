// TDD tests for the Viral AI One-Line Jokes entry.
// Run: node test.mjs   (from the entry directory)
// Expects main.ts to write one original one-line joke to output/entry.txt:
// UTF-8, 1-280 chars, a single line, byte-identical across two runs.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dir = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(dir, "output");
const outFile = path.join(outDir, "entry.txt");

let failures = 0;
function check(name, ok, extra = "") {
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${extra ? " — " + extra : ""}`);
  if (!ok) failures++;
}

function runMain() {
  execFileSync("node", ["main.ts"], { cwd: dir, stdio: "pipe" });
}

// 1. entrypoint exists
check("main.ts exists", fs.existsSync(path.join(dir, "main.ts")));

// 2. first run exits 0 and writes the file
let ran = false;
try {
  runMain();
  ran = true;
} catch (e) {
  check("main.ts runs with exit 0", false, String(e.message).slice(0, 120));
}
if (ran) {
  check("main.ts runs with exit 0", true);
  check("output/entry.txt exists", fs.existsSync(outFile));
}

if (fs.existsSync(outFile)) {
  const buf = fs.readFileSync(outFile);
  const text = buf.toString("utf8");
  // 3. gate: 1-280 characters, not only whitespace
  const chars = [...text].length;
  check("entry.txt is 1-280 characters", chars >= 1 && chars <= 280, `${chars} chars`);
  check("entry.txt is not only whitespace", text.trim().length > 0);
  // 4. single line: no newline characters at all
  check("entry.txt is a single line", !text.includes("\n") && !text.includes("\r"));
  // 5. no dotfiles in output/
  const names = fs.readdirSync(outDir);
  check("output/ holds no dotfile", names.every((n) => !n.startsWith(".")));
  // 6. determinism: second run, byte-identical
  const sha1 = createHash("sha256").update(buf).digest("hex");
  try {
    runMain();
    const buf2 = fs.readFileSync(outFile);
    const sha2 = createHash("sha256").update(buf2).digest("hex");
    check("two runs are byte-identical", sha1 === sha2, sha1.slice(0, 16));
  } catch (e) {
    check("second run exits 0", false, String(e.message).slice(0, 120));
  }
}

if (failures > 0) {
  console.log(`${failures} test(s) FAILED`);
  process.exit(1);
}
console.log("ALL TESTS PASSED");
