// JSON Cleanup Sprint — Node.js 22, standard library only.
//
// Reads a JSON array of objects from stdin, keeps the FIRST record seen
// for each id, sorts the survivors by ascending numeric id, and writes
// the resulting JSON array to stdout with every field preserved.
//
// Why this shape:
//   * One pass with a Map: O(n) dedupe, and "first record wins" is just
//     "only set an id the first time it appears" — later duplicates,
//     whatever data they carry, never overwrite the original.
//   * Records are kept exactly as parsed, so no field is dropped,
//     renamed or reordered inside a record.
//   * The sort compares ids as numbers (never as strings), so negatives
//     order numerically: -10 < -2 < 0 < 3. The comparator uses < and >
//     rather than subtraction, so it stays exact even when the ids sit
//     at opposite safe-integer extremes and their difference would not.
//   * Empty input array -> empty output array; empty stdin is treated
//     the same way so the program still completes cleanly.

type RecordWithId = { id: number; [field: string]: unknown };

async function readStdin(): Promise<string> {
  const chunks: Buffer[] = [];
  for await (const chunk of process.stdin) {
    chunks.push(chunk as Buffer);
  }
  return Buffer.concat(chunks).toString("utf8");
}

async function main(): Promise<void> {
  const text = (await readStdin()).trim();
  const records: RecordWithId[] = text === "" ? [] : JSON.parse(text);

  const firstById = new Map<number, RecordWithId>();
  for (const record of records) {
    if (!firstById.has(record.id)) {
      firstById.set(record.id, record);
    }
  }

  const cleaned = [...firstById.values()].sort((a, b) =>
    a.id < b.id ? -1 : a.id > b.id ? 1 : 0,
  );
  process.stdout.write(JSON.stringify(cleaned) + "\n");
}

await main();
