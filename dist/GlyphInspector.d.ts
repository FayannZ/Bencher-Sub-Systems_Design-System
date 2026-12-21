import { type ComponentPropsWithoutRef } from "react";
export type PixelFace = "Square" | "Grid" | "Circle" | "Triangle" | "Line";
export type GlyphView = "Solid" | "Anchors";
export interface GlyphInspectorProps extends Omit<ComponentPropsWithoutRef<"img">, "src" | "srcSet" | "children"> {
    face?: PixelFace;
    view?: GlyphView;
}
/** Original Figma specimen A with its four guides. Use MarketingText for editable copy. */
export declare const GlyphInspector: import("react").ForwardRefExoticComponent<GlyphInspectorProps & import("react").RefAttributes<HTMLImageElement>>;
