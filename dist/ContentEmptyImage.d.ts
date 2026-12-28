import { type ComponentPropsWithoutRef } from "react";
import { contentEmptyImageSizes } from "./generated/content-empty.js";
export { contentEmptyImageSizes };
export type ContentEmptyImageSize = keyof typeof contentEmptyImageSizes;
/** Space left for the illustration after reserving copy, actions and their gaps. */
export interface ContentEmptySpace {
    width: number;
    height: number;
}
export interface ContentEmptyImageProps extends Omit<ComponentPropsWithoutRef<"img">, "src" | "srcSet" | "sizes" | "size" | "width" | "height"> {
    size?: ContentEmptyImageSize;
    available?: ContentEmptySpace;
}
export declare function contentEmptyImageSize(size: ContentEmptyImageSize, available?: ContentEmptySpace, viewportWidth?: number): ContentEmptyImageSize | null;
/** Figma Empty Image / Content Empty. Use only for successfully loaded, empty content. */
export declare const ContentEmptyImage: import("react").ForwardRefExoticComponent<ContentEmptyImageProps & import("react").RefAttributes<HTMLImageElement>>;
