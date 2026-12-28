import { createRequire } from "node:module";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const require = createRequire(import.meta.url);
const svgData = svg => 'url("data:image/svg+xml;base64,' + Buffer.from(svg).toString("base64") + '")';
const primary = "#111111";
const secondary = "#eeeeee";

function nativeGlyphs(aliases) {
  const dir = dirname(require.resolve("@ant-design/icons-svg/lib/asn/PlusOutlined"));
  const groups = new Map();
  // These legacy asset names differ from the names in Ant's rendered DOM.
  const nativeAliases = {
    "filled/alipay-circle": aliases["filled/alipay-circle-1"],
    "outlined/alipay-circle": aliases["outlined/alipay-circle-1"],
    "outlined/moon": aliases["outlined/frame"],
  };
  for (const file of readdirSync(dir).filter(f => f.endsWith(".js")).sort()) {
    const definition = require(join(dir, file)).default;
    if (!definition?.icon) continue;
    const fmt = { outlined: "outlined", filled: "filled", twotone: "two-tone" }[definition.theme];
    const key = fmt + "/" + definition.name;
    const asset = aliases[key] ?? nativeAliases[key];
    if (!asset) continue;
    const svg = typeof definition.icon === "function" ? definition.icon(primary, secondary) : definition.icon;
    const group = groups.get(definition.name) ?? [];
    const grouped = svg.children.length === 1 && svg.children[0].tag === "g";
    const paths = grouped ? svg.children[0].children : svg.children;
    group.push({ asset, fmt, svg, paths, scope: grouped ? ">g:nth-child(1)" : "" });
    groups.set(definition.name, group);
  }
  return groups;
}

// The upstream SVG has no theme attribute. Match its actual path signature so
// SearchOutlined and SearchFilled keep distinct formats without changing imports.
function signature(entry, siblings) {
  const { paths, scope } = entry;
  for (const [i, node] of paths.entries()) {
    if (node.tag !== "path" || !node.attrs.d) continue;
    for (const size of [24, 48, 96, 192, node.attrs.d.length]) {
      const prefix = node.attrs.d.slice(0, size);
      if (siblings.some(s => s !== entry && s.scope === scope && s.paths[i]?.attrs?.d?.startsWith(prefix))) continue;
      return ':has(' + scope + '>path:nth-child(' + (i + 1) + ')[d^="' + prefix + '"])';
    }
  }
  // A few upstream exports are true aliases with indistinguishable DOM.
  const i = paths.findIndex(node => node.tag === "path" && node.attrs.d);
  return i < 0 ? "" : ':has(' + scope + '>path:nth-child(' + (i + 1) + ')[d^="' + paths[i].attrs.d.slice(0, 96) + '"])';
}

function masks(svg) {
  const marked = svg.replace(/\sopacity="(0?\.\d+)"/g, (attr, value) => Number(value) < 1 ? ' class="bencher-secondary"' : attr);
  if (marked === svg) return { front: svgData(svg) };
  const make = css => svgData(marked.replace(/(<svg[^>]*>)/, "$1<style>" + css + "</style>"));
  return {
    front: make(".bencher-secondary{display:none}"),
    back: make("svg{visibility:hidden}.bencher-secondary,.bencher-secondary *{visibility:visible}"),
  };
}

export function generateNativeIconStyles({ root, paths, aliases }) {
  const rules = ["/* Generated for native Ant React imports and AntD's internal icons. */",
    '@supports (d: path("M0 0h1v1z")) and (mask-image: linear-gradient(black,black)) and selector(svg:has(path)) {'];
  // AntD renders the same solid glyph for both Alert layouts. The design uses
  // a two-layer glyph for the 24px slot when a description is present.
  const alertStatus = new Map([
    ["check-circle", "success"], ["info-circle", "info"],
    ["exclamation-circle", "warning"], ["close-circle", "error"],
  ]);
  const groups = nativeGlyphs(aliases);
  for (const [name, entries] of groups) {
    const seen = new Set();
    for (const entry of entries) {
      const { svg, asset, fmt } = entry;
      const sig = signature(entry, entries);
      if (!sig || seen.has(sig)) continue;
      seen.add(sig);
      const selector = 'svg[data-icon="' + name + '"][viewBox="' + svg.attrs.viewBox + '"]' + sig;
      const [x, y, w, h] = svg.attrs.viewBox.split(/\s+/).map(Number);
      const rect = 'd:path("M' + x + ' ' + y + 'h' + w + 'v' + h + 'h-' + w + 'Z");';
      const artwork = readFileSync(new URL(paths.get(asset), root), "utf8");
      const mask = fmt === "two-tone" ? masks(artwork) : { front: svgData(artwork) };
      const layers = entry.paths;
      const firstPrimary = layers.findIndex(n => n.tag === "path" && n.attrs.fill === primary);
      const front = firstPrimary < 0 ? layers.findIndex(n => n.tag === "path") : firstPrimary;
      const back = layers.findIndex(n => n.attrs?.fill === secondary);
      if (layers[front]?.tag !== "path") continue;
      const box = rect + "visibility:inherit;mask-origin:fill-box;mask-clip:fill-box;mask-position:center;mask-size:100% 100%;mask-repeat:no-repeat;";
      // Preserve visibility through the real SVG ancestry, including grouped paths.
      // Only siblings of the mask paths are suppressed.
      rules.push(selector + entry.scope + " > :not(title):not(desc){visibility:hidden}");
      rules.push(selector + entry.scope + " > path:nth-child(" + (front + 1) + "){" + box + "mask-image:" + mask.front + "}");
      if (fmt === "filled" && alertStatus.has(name)) {
        const detail = aliases["role/status." + alertStatus.get(name) + ".detail"];
        const data = svgData(readFileSync(new URL(paths.get(detail), root), "utf8"));
        const scope = '[class*="-alert-with-description"] > [class*="-alert-icon"] ';
        rules.push(scope + selector + entry.scope + " > path:nth-child(" + (front + 1) + "){mask-image:" + data + "}");
      }
      if (back >= 0 && layers[back].tag === "path" && mask.back) {
        // Cut the foreground out of the back layer, including when the native
        // component emits its secondary-color path after the primary one.
        rules.push(selector + entry.scope + " > path:nth-child(" + (back + 1) + "){" + box + "mask-image:" + mask.back + "," + mask.front + ";mask-composite:subtract}");
      }
    }
  }
  rules.push("}", "");
  // AntD paints picker arrows with rotated CSS borders, outside the SVG rules above.
  // Keep the native buttons and any custom prevIcon / nextIcon elements intact.
  rules.push("@supports (mask-image: linear-gradient(black,black)) {");
  for (const [slot, role] of [["super-prev", "fastBack"], ["prev", "previous"], ["next", "next"], ["super-next", "fastForward"]]) {
    const asset = paths.get(aliases["role/nav." + role]);
    // At 12px the Figma calendar retains 2px strokes in a 24-unit source viewBox.
    const icon = readFileSync(new URL(asset, root), "utf8").replaceAll('stroke-width="2"', 'stroke-width="4"');
    const selector = '[class*="-picker-header"] > button > span[class*="-picker-' + slot + '-icon"]:empty';
    rules.push(selector + "{width:12px;height:12px;transform:none;background:currentColor;mask:" + svgData(icon) + " center/contain no-repeat}");
    rules.push(selector + "::before," + selector + "::after{content:none}");
    rules.push('[class*="-picker-panel-rtl"] ' + selector + "{transform:scaleX(-1)}");
  }
  rules.push("}", "");
  writeFileSync(new URL("styles/native-icons.css", root), rules.join("\n"));
}
