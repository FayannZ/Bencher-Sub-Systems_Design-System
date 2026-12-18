import { forwardRef, type ComponentPropsWithoutRef } from "react";
import { glyphs } from "./generated/glyphs.js";

export type PixelFace = "Square" | "Grid" | "Circle" | "Triangle" | "Line";
export type GlyphView = "Solid" | "Anchors";
export interface GlyphInspectorProps extends Omit<ComponentPropsWithoutRef<"img">, "src" | "srcSet" | "children"> {
  face?: PixelFace;
  view?: GlyphView;
}

/** Original Figma specimen A with its four guides. Use MarketingText for editable copy. */
export const GlyphInspector = forwardRef<HTMLImageElement, GlyphInspectorProps>(function GlyphInspector(
  { face = "Square", view = "Solid", alt = "Geist Pixel " + face + " · A · " + view, ...props }, ref,
) {
  const key = `${face}-${view}` as const;
  return <img ref={ref} width={480} height={232} {...props} alt={alt} src={glyphs[key]} />;
});

export interface MarketingTextProps extends ComponentPropsWithoutRef<"span"> {
  face?: PixelFace;
  level?: "H0" | "H1" | "H3";
}

export const MarketingText = forwardRef<HTMLSpanElement, MarketingTextProps>(function MarketingText(
  { face = "Square", level = "H1", className, ...props }, ref,
) {
  const cls = "bencher-marketing-pixel-" + face.toLowerCase() + "-" + level.toLowerCase();
  return <span ref={ref} {...props} className={["bencher-marketing", cls, className].filter(Boolean).join(" ")} />;
});

export interface NumericTextProps extends Omit<ComponentPropsWithoutRef<"span">, "children"> {
  children: string | number;
}

/** Preserve language runs and units. Numbers inside identifiers like H1 and hex swatches stay in context. */
export function dataRuns(text: string, button = false) {
  const tokens = /#[a-f\d]{6}(?:[a-f\d]{2})?\b|[+−-]?\d+(?:[.,:∶-]\d+)*(?:[ \t]*\/[ \t]*\d+)*%?|[\p{Script=Han}\u3000-\u303f\uff01-\uff60]+/giu;
  let offset = 0;
  const parts = [];
  for (const { 0: value, index } of text.matchAll(tokens)) {
    const end = index + value.length;
    const chinese = /^[\p{Script=Han}\u3000-\u303f\uff01-\uff60]/u.test(value);
    if (!chinese && (value.startsWith("#") || /[a-z_@]$/i.test(text.slice(0, index)) ||
        /^(?!(?:px|ms|rem|em|pt|s|KB|MB|GB|TB|kg|cm|mm|fps|Hz)\b)[a-z_]/i.test(text.slice(end)))) continue;
    if (index > offset) parts.push(text.slice(offset, index));
    const cls = chinese ? (button ? "bencher-btn-cjk" : "bencher-cjk") : "bencher-numeric";
    parts.push(<span className={cls} key={index}>{value}</span>);
    offset = end;
  }
  if (!parts.length) return text;
  if (offset < text.length) parts.push(text.slice(offset));
  return parts;
}

export const NumericText = forwardRef<HTMLSpanElement, NumericTextProps>(function NumericText(
  { children, ...props }, ref,
) {
  return <span ref={ref} {...props}>{dataRuns(String(children))}</span>;
});
