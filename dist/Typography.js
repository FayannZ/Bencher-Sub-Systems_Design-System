import { jsx as _jsx } from "react/jsx-runtime";
import { forwardRef } from "react";
import { glyphs } from "./generated/glyphs.js";
/** Original Figma specimen A with its four guides. Use MarketingText for editable copy. */
export const GlyphInspector = forwardRef(function GlyphInspector({ face = "Square", view = "Solid", alt = "Geist Pixel " + face + " · A · " + view, ...props }, ref) {
    const key = `${face}-${view}`;
    return _jsx("img", { ref: ref, width: 480, height: 232, ...props, alt: alt, src: glyphs[key] });
});
export const MarketingText = forwardRef(function MarketingText({ face = "Square", level = "H1", className, ...props }, ref) {
    const cls = "bencher-marketing-pixel-" + face.toLowerCase() + "-" + level.toLowerCase();
    return _jsx("span", { ref: ref, ...props, className: ["bencher-marketing", cls, className].filter(Boolean).join(" ") });
});
/** Preserve language runs and units. Numbers inside identifiers like H1 and hex swatches stay in context. */
export function dataRuns(text, button = false) {
    const tokens = /#[a-f\d]{6}(?:[a-f\d]{2})?\b|[+−-]?\d+(?:[.,:∶-]\d+)*(?:[ \t]*\/[ \t]*\d+)*%?|[\p{Script=Han}\u3000-\u303f\uff01-\uff60]+/giu;
    let offset = 0;
    const parts = [];
    for (const { 0: value, index } of text.matchAll(tokens)) {
        const end = index + value.length;
        const chinese = /^[\p{Script=Han}\u3000-\u303f\uff01-\uff60]/u.test(value);
        if (!chinese && (value.startsWith("#") || /[a-z_@]$/i.test(text.slice(0, index)) ||
            /^(?!(?:px|ms|rem|em|pt|s|KB|MB|GB|TB|kg|cm|mm|fps|Hz)\b)[a-z_]/i.test(text.slice(end))))
            continue;
        if (index > offset)
            parts.push(text.slice(offset, index));
        const cls = chinese ? (button ? "bencher-btn-cjk" : "bencher-cjk") : "bencher-numeric";
        parts.push(_jsx("span", { className: cls, children: value }, index));
        offset = end;
    }
    if (!parts.length)
        return text;
    if (offset < text.length)
        parts.push(text.slice(offset));
    return parts;
}
export const NumericText = forwardRef(function NumericText({ children, ...props }, ref) {
    return _jsx("span", { ref: ref, ...props, children: dataRuns(String(children)) });
});
