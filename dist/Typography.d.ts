import { type ComponentPropsWithoutRef } from "react";
export type PixelFace = "Square" | "Grid" | "Circle" | "Triangle" | "Line";
export type GlyphView = "Solid" | "Anchors";
export interface GlyphInspectorProps extends Omit<ComponentPropsWithoutRef<"img">, "src" | "srcSet" | "children"> {
    face?: PixelFace;
    view?: GlyphView;
}
/** Original Figma specimen A with its four guides. Use MarketingText for editable copy. */
export declare const GlyphInspector: import("react").ForwardRefExoticComponent<GlyphInspectorProps & import("react").RefAttributes<HTMLImageElement>>;
export interface MarketingTextProps extends ComponentPropsWithoutRef<"span"> {
    face?: PixelFace;
    level?: "H0" | "H1" | "H3";
}
export declare const MarketingText: import("react").ForwardRefExoticComponent<MarketingTextProps & import("react").RefAttributes<HTMLSpanElement>>;
export interface NumericTextProps extends Omit<ComponentPropsWithoutRef<"span">, "children"> {
    children: string | number;
}
/** Preserve language runs and units. Numbers inside identifiers like H1 and hex swatches stay in context. */
export declare function dataRuns(text: string, button?: boolean): string | (string | import("react").JSX.Element)[];
export declare const NumericText: import("react").ForwardRefExoticComponent<NumericTextProps & import("react").RefAttributes<HTMLSpanElement>>;
