import { forwardRef, type ComponentPropsWithoutRef } from "react";
import { emptyImages } from "./generated/empty-images.js";

export { emptyImages };
export type EmptyImageType = keyof typeof emptyImages;
export interface EmptyImageProps extends Omit<ComponentPropsWithoutRef<"img">, "type" | "src" | "srcSet"> {
  type: EmptyImageType;
}

/** Use in Empty.image. The description normally carries the accessible text. */
export const EmptyImage = forwardRef<HTMLImageElement, EmptyImageProps>(function EmptyImage(
  { type, alt = "", ...props }, ref,
) {
  return <img {...props} ref={ref} data-bencher-empty-image={type} src={emptyImages[type]} alt={alt} />;
});
