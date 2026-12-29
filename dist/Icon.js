import { jsx as _jsx } from "react/jsx-runtime";
import { forwardRef, Suspense } from "react";
import { getIcon } from "#bencher-icons";
import { domainIcons, fallback } from "./generated/domain-icons.js";
import { iconAliases } from "./generated/icon-aliases.js";
import { defaultIconSize } from "./IconBase.js";
export function getDomainIconName(key) {
    return key && Object.hasOwn(domainIcons, key) ? domainIcons[key] : fallback;
}
function resolveIcon(name) {
    if (Object.hasOwn(iconAliases, name))
        return iconAliases[name];
    if (name.startsWith("lucide/") || name.startsWith("brand/") || name.startsWith("compat/") || name.startsWith("pixel-duotone/"))
        return name;
    return ("lucide/" + name);
}
export const Icon = /* @__PURE__ */ forwardRef(function Icon({ name, ...props }, ref) {
    const asset = resolveIcon(name);
    const Glyph = getIcon(asset);
    // Reserve both axes while a browser fetches a previously unseen icon group.
    const size = props.size ?? defaultIconSize(asset);
    const placeholder = _jsx("span", { "data-bencher-icon": "", "data-bencher-loading": asset, "aria-hidden": "true", style: {
            display: "inline-block", flex: "none", width: size, height: size, ...props.style, visibility: "hidden",
        } });
    return _jsx(Suspense, { fallback: placeholder, children: _jsx(Glyph, { ...props, ref: ref }) }, asset);
});
