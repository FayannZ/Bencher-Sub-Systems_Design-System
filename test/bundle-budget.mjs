import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync, mkdirSync, mkdtempSync, rmSync, symlinkSync } from "node:fs";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { metrics } from "../scripts/measure-bundles.mjs";
import { checkBoard } from "../scripts/icon-board.mjs";

const dir = mkdtempSync(join(tmpdir(), "bencher-budget-"));
try {
  const pack = JSON.parse(execFileSync("npm", ["pack", "--json", "--pack-destination", dir], {encoding:"utf8"}))[0];
  assert.ok(pack.size < 9 * 1024 ** 2, "Tarball exceeds 9 MiB");
  assert.ok(pack.files.every(f => !/^(boards|figma|assets)\//.test(f.path)), "Design archive included in tarball");
  const lib = join(dir, "node_modules/@bencher/design-system");
  mkdirSync(lib, { recursive: true });
  execFileSync("tar", ["-xf", join(dir, pack.filename), "--strip-components=1", "-C", lib]);
  for (const pkg of ["react", "react-dom", "antd"]) symlinkSync(resolve("node_modules", pkg), join(dir, "node_modules", pkg), "dir");
  const m = await metrics(dir);
  console.table(m);
  console.log("Tarball bytes", pack.size, "Figma labels", checkBoard());
  const roles = new Set(Object.values(JSON.parse(readFileSync("assets/icons/roles.json"))));
  for (const [key, svgs, maxKiB, gzipKiB] of [
    ["button", 0, 400, 132], ["single", 1, 400, 132], ["pair", 2, 400, 132],
    ["split", roles.size, 500, 165], ["marketing", 0, 20, 8], ["inspector", 10, 350, 82],
  ]) {
    const x = m[key];
    assert.equal(x.svgs, svgs, key + " unexpected inline SVG count");
    assert.ok(x.bytes > 0 && x.bytes < maxKiB * 1024 && x.gzip < gzipKiB * 1024, key + " exceeds bundle budget");
    if (key !== "inspector") assert.equal(x.glyphBytes, 0, key + " imported marketing specimens");
    if (key === "split") assert.ok(x.iconBytes < 80 * 1024, "Only the small synchronous role group may load");
    else if (key !== "single" && key !== "pair") assert.equal(x.iconBytes, 0, key + " imported icon catalog");
  }
  assert.ok(m.single.bytes - m.button.bytes < 5 * 1024, "One named plus icon should add less than 5 KiB");
  assert.ok(m.split.deferred > 0 && m.split.deferred < 10 * 1024 ** 2, "Check deferred icon groups");
  assert.equal(m.legacy.glyphBytes, 0);
  assert.ok(m.legacy.bytes < 10 * 1024 ** 2, "Single-file legacy fallback exceeds 10 MiB");
} finally {
  rmSync(dir, { recursive: true, force: true });
}
