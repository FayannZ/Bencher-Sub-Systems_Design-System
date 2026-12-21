import { build } from "esbuild";
import { gzipSync } from "node:zlib";
import { readFileSync, realpathSync } from "node:fs";
import { resolve, relative } from "node:path";

// Build the consuming application, including React and AntD. The entry budget
// follows only static imports. Count deferred output separately to expose its cost.
export async function measure(dir, source, split = false) {
  const { outputFiles, metafile } = await build({
    absWorkingDir: dir, stdin: { contents: source, resolveDir: dir }, bundle: true, write: false,
    platform: "browser", format: "esm", splitting: split, outdir: "measure", minify: true,
    metafile: true, define: { "process.env.NODE_ENV": '"production"' },
  });
  const outputs = metafile.outputs;
  const files = new Map(outputFiles.map(file => [relative(dir, file.path), file.contents]));
  const entry = Object.keys(outputs).find(path => outputs[path].entryPoint === "<stdin>");
  if (!entry || !files.has(entry)) throw Error("Missing browser entry " + entry + " in " + [...files.keys()].slice(0, 2));
  const seen = new Set();
  function include(path) {
    if (seen.has(path)) return;
    seen.add(path);
    for (const dep of outputs[path].imports) {
      if (dep.kind === "import-statement" && !dep.external) include(dep.path);
    }
  }
  include(entry);
  const result = { bytes: 0, gzip: 0, deferred: 0, svgs: 0, glyphBytes: 0, iconBytes: 0 };
  for (const [path, buffer] of files) {
    if (!seen.has(path)) { result.deferred += buffer.length; continue; }
    result.bytes += buffer.length;
    result.gzip += gzipSync(buffer).length;
    result.svgs += Buffer.from(buffer).toString().split("data:image/svg+xml;base64,").length - 1;
    for (const [file, info] of Object.entries(outputs[path].inputs)) {
      if (file.endsWith("/generated/glyphs.js")) result.glyphBytes += info.bytesInOutput;
      if (/\/generated\/icons-[^/]+\.js$/.test(file)) result.iconBytes += info.bytesInOutput;
    }
  }
  return result;
}

export async function metrics(project) {
  const dir = realpathSync(resolve(project));
  const pkg = JSON.parse(readFileSync(resolve(dir, "node_modules/@bencher/design-system/package.json")));
  const prefix = 'import {createElement as h} from "react"; import {Button,Icon,MarketingText,GlyphInspector} from "@bencher/design-system";';
  const app = icon => prefix + 'console.log(h(Button,' + (icon ? '{icon:' + icon + '}' : 'null') + ',"Add"))';
  const legacy = app('h(Icon,{name:"role/action.add"})');
  const values = {
    button: await measure(dir, app()),
    legacy: await measure(dir, legacy),
    split: await measure(dir, legacy, true),
    marketing: await measure(dir, prefix + 'console.log(h(MarketingText,null,"BENCHER AI"))'),
    inspector: await measure(dir, prefix + 'console.log(h(GlyphInspector))'),
  };
  if (pkg.exports["./icons"]) {
    values.single = await measure(dir, 'import {PlusIcon} from "@bencher/design-system/icons";' + app('h(PlusIcon)'));
    values.pair = await measure(dir, 'import {PlusIcon,HeartDuotoneIcon} from "@bencher/design-system/icons";' + prefix +
      'console.log(h(Button,{startIcon:h(PlusIcon),endIcon:h(HeartDuotoneIcon)},"Add"))');
  }
  return values;
}
