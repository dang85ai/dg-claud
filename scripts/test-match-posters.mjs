import assert from "node:assert/strict";
import { readFile, access } from "node:fs/promises";
import ts from "typescript";
const code = ts.transpileModule(await readFile("lib/match-posters.ts", "utf8"), {compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
const { matchPosters, torontoDateKey, upcomingMatchPosters, kickoffLabel } = await import("data:text/javascript;base64," + Buffer.from(code).toString("base64"));
assert.equal(matchPosters.length, 8);
assert.equal(new Set(matchPosters.map(m=>m.date)).size, 8);
assert.equal(torontoDateKey(new Date("2026-12-06T04:59:59.999Z")), "2026-12-05");
assert.equal(torontoDateKey(new Date("2026-12-06T05:00:00Z")), "2026-12-06");
assert.equal(torontoDateKey(new Date("2027-07-01T03:59:59Z")), "2027-06-30");
assert.equal(torontoDateKey(new Date("2027-07-01T04:00:00Z")), "2027-07-01");
assert.equal(upcomingMatchPosters("2026-11-30")[0].date, "2026-12-05");
for (let i=0;i<matchPosters.length;i++) {
  const match=matchPosters[i];
  // All these fixtures fall in Toronto standard time.
  const lastMoment = new Date(match.date + "T23:59:59-05:00");
  const midnight = new Date(lastMoment.getTime()+1000);
  assert.equal(upcomingMatchPosters(torontoDateKey(lastMoment))[0].date, match.date);
  assert.equal(upcomingMatchPosters(torontoDateKey(midnight))[0]?.date, matchPosters[i+1]?.date);
  await access("public"+match.poster);
}
assert.deepEqual(upcomingMatchPosters("2027-02-21"), []);
assert.deepEqual(upcomingMatchPosters("2026-12-01",[]), []);
assert.equal(upcomingMatchPosters("2026-12-01",[...matchPosters].reverse())[0].date,"2026-12-05");
assert.equal(kickoffLabel("09:00"),"9:00 AM");
assert.equal(kickoffLabel("18:00"),"6:00 PM");
console.log("Match poster checks passed: eight assets, each match-day rollover, Toronto timezone, DST, empty and finished schedules.");
