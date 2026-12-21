import { jsx as _jsx } from "react/jsx-runtime";
import { forwardRef } from "react";
import { glyphs } from "./generated/glyphs.js";
/** Original Figma specimen A with its four guides. Use MarketingText for editable copy. */
export const GlyphInspector = /* @__PURE__ */ forwardRef(function GlyphInspector({ face = "Square", view = "Solid", alt = "Geist Pixel " + face + " · A · " + view, ...props }, ref) {
    const key = `${face}-${view}`;
    return _jsx("img", { ref: ref, width: 480, height: 232, ...props, alt: alt, src: glyphs[key] });
});
