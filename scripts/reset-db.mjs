// Deletes the local SQLite database. It is rebuilt from the seed data and the
// OSM snapshot the next time the app starts. Admin-entered data is lost.
import { rm } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const dir = join(dirname(fileURLToPath(import.meta.url)), "..", "data");
for (const f of ["foodnearby.db", "foodnearby.db-wal", "foodnearby.db-shm"]) {
  await rm(join(dir, f), { force: true });
}
console.log("Local database deleted. It will be recreated on next start.");
