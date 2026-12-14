import { jsx as _jsx } from "react/jsx-runtime";
import { forwardRef } from "react";
import { icons } from "./generated/icons.js";
import { iconAliases } from "./generated/icon-aliases.js";
function resolveIcon(name) {
    if (Object.hasOwn(iconAliases, name))
        return iconAliases[name];
    if (Object.hasOwn(icons, name))
        return name;
    return ("lucide/" + name);
}
export const Icon = forwardRef(function Icon({ name, size = "var(--bencher-icon-size, var(--bencher-slot-icon-size, 20px))", label, style, ...props }, ref) {
    const asset = resolveIcon(name);
    const accessible = Boolean(label || props["aria-label"] || props["aria-labelledby"]);
    // The alpha mask preserves Lucide's secondary layer and inherits the control's state color.
    const mask = `url("${icons[asset]}") center / contain no-repeat`;
    return _jsx("span", { ref: ref, "data-bencher-icon": "", "data-bencher-glyph": asset, role: accessible ? "img" : undefined, "aria-label": label, "aria-hidden": accessible ? undefined : true, ...props, style: { display: "inline-block", flex: "none", width: size, height: size, backgroundColor: "currentColor", mask, WebkitMask: mask, ...style } });
});
