import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef } from "react";
import { brand } from "./generated/brand.js";
export const PixelArrow = forwardRef(function PixelArrow({ alt = "", ...props }, ref) {
    return _jsx("img", { ref: ref, width: 80, height: 80, ...props, alt: alt, src: brand["pixel-arrow"] });
});
export const HeroGridTile = forwardRef(function HeroGridTile({ active, className, ...props }, ref) {
    return _jsxs("span", { ...props, ref: ref, "data-active": active, className: ["bencher-hero-grid-tile", className].filter(Boolean).join(" "), children: [_jsx("img", { alt: "", width: 48, height: 48, src: brand["hero-tile-idle"] }), _jsx("img", { alt: "", width: 48, height: 48, src: brand["hero-tile-active"] })] });
});
