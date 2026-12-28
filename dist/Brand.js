import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef } from "react";
import { brand } from "./generated/brand.js";
export const PixelArrow = forwardRef(function PixelArrow({ alt = "", ...props }, ref) {
    return _jsx("img", { ref: ref, width: 80, height: 80, ...props, alt: alt, src: brand["pixel-arrow"] });
});
/** Decorative marker for the primary page title. The heading owns the gap. */
export const PixelBar = forwardRef(function PixelBar({ className }, ref) {
    return _jsx("img", { ref: ref, className: className, src: brand["pixel-bar"], width: 12, height: 24, alt: "", "aria-hidden": "true", draggable: false, style: { display: "block", flex: "none", width: 12, height: 24, maxWidth: "none", pointerEvents: "none" } });
});
export const HeroGridTile = forwardRef(function HeroGridTile({ active, className, ...props }, ref) {
    return _jsxs("span", { ...props, ref: ref, "data-active": active, className: ["bencher-hero-grid-tile", className].filter(Boolean).join(" "), children: [_jsx("img", { alt: "", width: 48, height: 48, src: brand["hero-tile-idle"] }), _jsx("img", { alt: "", width: 48, height: 48, src: brand["hero-tile-active"] })] });
});
