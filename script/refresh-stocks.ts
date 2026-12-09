// Adds newly listed S&P 500 companies to shared/tax-ticker/stocks.ts, from the
// public constituents list (github.com/datasets/s-and-p-500-companies).
//
// ADD ONLY. A company that leaves the index keeps its page (its URL may be
// indexed or linked), a stock added by hand (Anthropic, SpaceX, Indian ADRs)
// is never touched, and no name or sector is changed. Companies that left the
// index are only listed in the output.
//
//   npx tsx script/refresh-stocks.ts           show what would be added
//   npx tsx script/refresh-stocks.ts --write   add them to stocks.ts (then review the names and commit)
//
// New companies appear on the site at the next build: each gets a prerendered
// page, a sitemap entry and a place in the sector lists. Run it monthly.

import { readFileSync, writeFileSync } from "node:fs";
import { STOCKS } from "../shared/tax-ticker/stocks";

const SOURCE = "https://raw.githubusercontent.com/datasets/s-and-p-500-companies/main/data/constituents.csv";
const FILE = new URL("../shared/tax-ticker/stocks.ts", import.meta.url);

/** One CSV line into fields; handles "quoted, fields". */
function parseLine(line: string): string[] {
  const out: string[] = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (c === '"') {
      if (quoted && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else quoted = !quoted;
    } else if (c === "," && !quoted) {
      out.push(cur);
      cur = "";
    } else cur += c;
  }
  out.push(cur);
  return out;
}

/** "Alphabet Inc. (Class A)" and "Apple Inc." read better as "Alphabet" and "Apple". */
const tidyName = (n: string) =>
  n
    .replace(/\s*\(.*?\)\s*/g, " ")
    .replace(/[,.]?\s+(Inc|Corp|Corporation|Co|Company|Ltd|PLC|Holdings|Group Inc)\.?$/i, "")
    .replace(/\s+/g, " ")
    .trim();

async function main() {
  const res = await fetch(SOURCE, { signal: AbortSignal.timeout(20_000) });
  if (!res.ok) throw new Error(`constituents list answered ${res.status}`);
  const rows = (await res.text()).trim().split(/\r?\n/).map(parseLine);
  const header = rows.shift() ?? [];
  const iSym = header.indexOf("Symbol");
  const iName = header.indexOf("Security");
  const iSector = header.indexOf("GICS Sector");
  if ([iSym, iName, iSector].includes(-1)) throw new Error(`unexpected columns: ${header.join(", ")}`);
  if (rows.length < 400) throw new Error(`only ${rows.length} rows: refusing to trust the list`);

  const listed = new Set(STOCKS.map(([s]) => s));
  const current = new Set(rows.map((r) => r[iSym]));
  const added = rows
    .filter((r) => !listed.has(r[iSym]))
    .map((r) => [r[iSym], tidyName(r[iName]), r[iSector]] as [string, string, string]);
  const left = STOCKS.filter(([s]) => !current.has(s)).map(([s]) => s);

  console.log(`${rows.length} companies in the index, ${STOCKS.length} pages now.`);
  console.log(added.length ? `To add (${added.length}):\n${added.map((a) => `  ${a.join(" | ")}`).join("\n")}` : "Nothing to add.");
  console.log(`Not in the index now, pages kept: ${left.length}${left.length ? ` (${left.join(", ")})` : ""}`);

  if (!added.length || !process.argv.includes("--write")) return;
  for (const [s, , sector] of added) {
    if (!/^[A-Z]{1,5}(\.[A-Z])?$/.test(s)) throw new Error(`odd symbol ${s}`);
    if (!sector) throw new Error(`no sector for ${s}`);
  }
  const src = readFileSync(FILE, "utf8");
  const start = src.indexOf("export const STOCKS");
  const open = src.indexOf("[\n", src.indexOf("=", start));
  const close = src.indexOf("\n];", open);
  const lines = src.slice(open + 2, close).split("\n");
  const key = (l: string) => /\["([^"]+)"/.exec(l)?.[1] ?? "";
  for (const [s, n, sec] of added) lines.push(`  [${JSON.stringify(s)}, ${JSON.stringify(n)}, ${JSON.stringify(sec)}],`);
  lines.sort((a, b) => (key(a) < key(b) ? -1 : key(a) > key(b) ? 1 : 0));
  writeFileSync(FILE, `${src.slice(0, open + 2)}${lines.join("\n")}${src.slice(close)}`);
  console.log(`Added ${added.length} to shared/tax-ticker/stocks.ts. Review the names, then build.`);
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
