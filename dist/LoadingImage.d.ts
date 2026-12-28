import { type ComponentPropsWithoutRef } from "react";
import { loadingImageSizes } from "./generated/loading-image.js";
export type LoadingImageSize = keyof typeof loadingImageSizes;
export interface LoadingImageProps extends Omit<ComponentPropsWithoutRef<"img">, "src" | "srcSet" | "width" | "height" | "sizes"> {
    size?: LoadingImageSize;
}
/** Bencher loading illustration. Use the surrounding status element for announcements. */
export declare const LoadingImage: import("react").ForwardRefExoticComponent<LoadingImageProps & import("react").RefAttributes<HTMLImageElement>>;
