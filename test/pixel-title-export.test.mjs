import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import test from "node:test";
import { fileURLToPath } from "node:url";

test("the preview shares product typography and downloads the exact shipped underline", () => {
  const script = fileURLToPath(new URL("../scripts/generate-pixel-title.mjs", import.meta.url));
  execFileSync(process.execPath, [script, "--check"]);
  const html = readFileSync(new URL("../tools/pixel-title.html", import.meta.url), "utf8");
  assert.doesNotMatch(html, /(?:src|href)="https?:|\bfetch\(|<canvas|renderShadow/);
  assert.match(html, /<span id="text"><\/span>\s*<img src="..\/assets\/brand\/pixel-bar.svg" width="100" height="4"/);
  assert.match(html, /href="..\/assets\/brand\/pixel-bar.svg" download/);
});
