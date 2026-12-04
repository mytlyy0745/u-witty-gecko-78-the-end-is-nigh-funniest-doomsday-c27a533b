// u-witty-gecko-78-the-end-is-nigh-funniest-doomsday-c27a533b: one-line text entry for make.fun.
// Reads entry.txt, enforces the competition gate, writes it byte-identical
// to $MAKEFUN_OUTPUT_DIR/entry.txt (default /output/entry.txt), reads the
// output back and exits non-zero unless the bytes match.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const MAX_CHARS = 200;
const MAX_WORDS = null;
const here = dirname(fileURLToPath(import.meta.url));
const input = readFileSync(join(here, "entry.txt"));
const text = input.toString("utf8");

// Improvement B: validate the whole gate up front, before any directory
// is created or any file is written, so a bad entry fails fast with a
// clear message and never leaves a partial output behind.
function validateGate(input, text) {
  // The file must decode as clean UTF-8: no replacement characters from
  // invalid bytes, or the written copy would silently differ.
  if (!Buffer.from(text, "utf8").equals(input)) {
    console.error("gate failed: entry.txt is not valid UTF-8");
    process.exit(1);
  }
  const chars = [...text].length;
  if (chars < 1 || chars > MAX_CHARS) {
    console.error("gate failed: " + chars + " characters, need 1 to " + MAX_CHARS);
    process.exit(1);
  }
  if (text.trim().length === 0) {
    console.error("gate failed: entry is only white space");
    process.exit(1);
  }
  if (text.includes("\n") || text.includes("\r")) {
    console.error("gate failed: entry must be a single line");
    process.exit(1);
  }
  if (text !== text.trim()) {
    console.error("gate failed: entry has leading or trailing whitespace");
    process.exit(1);
  }
  if (MAX_WORDS !== null) {
    const words = text.split(/\s+/).filter(Boolean).length;
    if (words > MAX_WORDS) {
      console.error("gate failed: " + words + " words, need at most " + MAX_WORDS);
      process.exit(1);
    }
  }
  return chars;
}
const chars = validateGate(input, text);
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
// Improvement A: make sure the output file's parent directory exists
// (not just the configured output dir) before writing, so a nested
// MAKEFUN_OUTPUT_DIR can never fail the write.
mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, input);
const back = readFileSync(outPath);
if (!back.equals(input)) {
  console.error("output bytes differ from entry.txt");
  process.exit(1);
}
console.log("wrote " + outPath + " (" + chars + " characters, " + input.length + " bytes, bytes match)");
