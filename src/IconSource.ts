import { icons, type Asset } from "./generated/icons.js";
import { createIcon, type NamedIcon } from "./IconBase.js";

// Synchronous server rendering, including renderToStaticMarkup.
const cache = new Map<Asset, NamedIcon>();
export function getIcon(asset: Asset): NamedIcon {
  const cached = cache.get(asset);
  if (cached) return cached;
  const icon = createIcon(asset, icons[asset]);
  cache.set(asset, icon);
  return icon;
}
