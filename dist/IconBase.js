import { jsx as _jsx } from "react/jsx-runtime";
import { forwardRef } from "react";
// Both static imports and the string-based API render exactly the same span and source SVG.
export function createIcon(asset, url) {
    return forwardRef(function BencherIcon({ size = "var(--bencher-icon-size, var(--bencher-slot-icon-size, 20px))", label, style, ...props }, ref) {
        const accessible = Boolean(label || props["aria-label"] || props["aria-labelledby"]);
        const mask = `url("${url}") center / contain no-repeat`;
        return _jsx("span", { ref: ref, "data-bencher-icon": "", "data-bencher-glyph": asset, role: accessible ? "img" : undefined, "aria-label": label, "aria-hidden": accessible ? undefined : true, ...props, style: { display: "inline-block", flex: "none", width: size, height: size, backgroundColor: "currentColor", mask, WebkitMask: mask, ...style } });
    });
}
