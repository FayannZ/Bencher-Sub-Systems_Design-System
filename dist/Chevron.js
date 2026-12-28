import { jsx as _jsx } from "react/jsx-runtime";
import { forwardRef } from "react";
import { bencherIconSizes } from "./generated/icon-sizes.js";
const paths = {
    down: "M6 9L12 15L18 9",
    right: "M9 18L15 12L9 6",
    up: "M18 15L12 9L6 15",
};
// The 2px stroke remains constant across the twelve Figma sizes.
export const Chevron = forwardRef(function Chevron({ textStyle = "H0", direction = "down", label, ...props }, ref) {
    const size = "var(--ws-icon-chevron-" + textStyle.toLowerCase() + ", " + bencherIconSizes.chevron[textStyle] + "px)";
    const named = label || props["aria-label"] || props["aria-labelledby"];
    return (_jsx("svg", { ref: ref, width: size, height: size, viewBox: "0 0 24 24", fill: "none", "aria-hidden": named ? undefined : true, role: named ? "img" : undefined, "aria-label": label, focusable: "false", ...props, children: _jsx("path", { d: paths[direction], stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", vectorEffect: "non-scaling-stroke" }) }));
});
