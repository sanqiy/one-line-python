import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

// One line of Python: print this month's calendar, straight from the stdlib.
// No loops, no date maths by hand — calendar.month does the whole job.
// The walrus grabs today's date once, then splat unpacks (year, month),
// so the line never repeats itself: every character earns its place.
const LINE =
  "print(__import__('calendar').month(*((d:=__import__('datetime').date.today()).year,d.month)))";

function validate(text: string): void {
  if (text.length === 0) throw new Error("entry is empty");
  if (text.length > 500) {
    throw new Error(`entry is ${text.length} characters, over the 500 limit`);
  }
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("entry must be a single line");
  }
  if (text !== text.trim()) {
    throw new Error("entry must not have leading or trailing whitespace");
  }
}

// Run the line for real with python3 and demand visible output, so the
// entry is proven to run as written. If python3 is absent (some sandboxes),
// fall back to the character checks above.
function verifyRuns(text: string): void {
  try {
    const out = execFileSync("python3", ["-c", text], {
      encoding: "utf8",
      timeout: 10_000,
    });
    if (out.trim().length === 0) {
      throw new Error("python3 ran the line but produced no visible output");
    }
    console.log("python3 verification output:\n" + out);
  } catch (err) {
    const code = (err as NodeJS.ErrnoException).code;
    if (code === "ENOENT") {
      console.warn("python3 not found; skipping execution check");
      return;
    }
    throw err;
  }
}

validate(LINE);
verifyRuns(LINE);

const outPath = process.env.MAKEFUN_OUTPUT ?? "/output/entry.txt";
mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, LINE + "\n");
console.log(`wrote ${LINE.length} characters to ${outPath}`);
