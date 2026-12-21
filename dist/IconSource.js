import { icons } from "./generated/icons.js";
import { createIcon } from "./IconBase.js";
// Synchronous server rendering, including renderToStaticMarkup.
const cache = new Map();
export function getIcon(asset) {
    const cached = cache.get(asset);
    if (cached)
        return cached;
    const icon = createIcon(asset, icons[asset]);
    cache.set(asset, icon);
    return icon;
}
