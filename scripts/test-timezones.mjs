/* Runs the whole test suite under several timezones. Month grouping must not depend on where the
   user is, so a date at 00:00 on the 1st has to land in that month everywhere. Cross-platform (no shell syntax). */
import { spawnSync } from "node:child_process";
const zones = ["UTC", "Asia/Ho_Chi_Minh", "America/Los_Angeles", "Pacific/Auckland"];
let failed = false;
for (const TZ of zones) {
  console.log("\n=== TZ=" + TZ + " ===");
  const r = spawnSync(process.execPath, ["--test", "tests/*.test.mjs"], { stdio: "inherit", env: { ...process.env, TZ } });
  if (r.status !== 0) failed = true;
}
process.exit(failed ? 1 : 0);
