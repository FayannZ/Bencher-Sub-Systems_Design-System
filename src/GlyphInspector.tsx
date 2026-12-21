import { forwardRef, type ComponentPropsWithoutRef } from "react";
import { glyphs } from "./generated/glyphs.js";

export type PixelFace = "Square" | "Grid" | "Circle" | "Triangle" | "Line";
export type GlyphView = "Solid" | "Anchors";
export interface GlyphInspectorProps extends Omit<ComponentPropsWithoutRef<"img">, "src" | "srcSet" | "children"> {
  face?: PixelFace;
  view?: GlyphView;
}

/** Original Figma specimen A with its four guides. Use MarketingText for editable copy. */
export const GlyphInspector = /* @__PURE__ */ forwardRef<HTMLImageElement, GlyphInspectorProps>(function GlyphInspector(
  { face = "Square", view = "Solid", alt = "Geist Pixel " + face + " · A · " + view, ...props }, ref,
) {
  const key = `${face}-${view}` as const;
  return <img ref={ref} width={480} height={232} {...props} alt={alt} src={glyphs[key]} />;
});
