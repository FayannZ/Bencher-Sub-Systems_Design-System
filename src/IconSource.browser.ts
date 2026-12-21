import { lazy, type LazyExoticComponent } from "react";
import type { Asset } from "./generated/icons.js";
import { createIcon, type NamedIcon } from "./IconBase.js";
import { icons as roles } from "./generated/icons-roles.js";
import { loaders } from "./generated/icon-loaders.js";

const cache = new Map<Asset, NamedIcon | LazyExoticComponent<NamedIcon>>();
export function getIcon(asset: Asset) {
  const cached = cache.get(asset);
  if (cached) return cached;
  // Semantic controls must render on the very first frame, even on a cold connection.
  if (Object.hasOwn(roles, asset)) {
    const component = createIcon(asset, roles[asset as keyof typeof roles]);
    cache.set(asset, component);
    return component;
  }
  const [family, format, slug] = asset.split("/");
  const key = family === "lucide" ? format + "-" + slug[0] : family;
  const glyph = lazy(async () => {
    const group = await loaders[key]();
    return { default: createIcon(asset, group[asset]) };
  });
  cache.set(asset, glyph);
  return glyph;
}
