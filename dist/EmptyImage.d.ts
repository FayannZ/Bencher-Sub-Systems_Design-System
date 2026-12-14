import { type ComponentPropsWithoutRef } from "react";
import { emptyImages } from "./generated/empty-images.js";
export { emptyImages };
export type EmptyImageType = keyof typeof emptyImages;
export interface EmptyImageProps extends Omit<ComponentPropsWithoutRef<"img">, "type" | "src" | "srcSet"> {
    type: EmptyImageType;
}
/** Use in Empty.image. The description normally carries the accessible text. */
export declare const EmptyImage: import("react").ForwardRefExoticComponent<EmptyImageProps & import("react").RefAttributes<HTMLImageElement>>;
