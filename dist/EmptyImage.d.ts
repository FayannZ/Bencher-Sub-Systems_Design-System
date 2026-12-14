import { type ComponentPropsWithoutRef } from "react";
import { emptyImages } from "./generated/empty-images.js";
import { closedJobImageSizes } from "./generated/closed-job.js";
export { emptyImages, closedJobImageSizes };
export type EmptyImageType = keyof typeof emptyImages;
export type ClosedJobImageSize = keyof typeof closedJobImageSizes;
type ImageProps = Omit<ComponentPropsWithoutRef<"img">, "type" | "src" | "srcSet" | "size">;
export type ClosedJobImageProps = ImageProps & {
    size?: ClosedJobImageSize;
};
export type EmptyImageProps = ImageProps & ({
    type: EmptyImageType;
    size?: undefined;
} | {
    type: "closed-job";
    size?: ClosedJobImageSize;
});
/** Use in Empty.image. The description normally carries the accessible text. */
export declare const EmptyImage: import("react").ForwardRefExoticComponent<EmptyImageProps & import("react").RefAttributes<HTMLImageElement>>;
/** Figma Empty Image / Closed Job. The default variant is the card artwork. */
export declare const ClosedJobImage: import("react").ForwardRefExoticComponent<ImageProps & {
    size?: ClosedJobImageSize;
} & import("react").RefAttributes<HTMLImageElement>>;
