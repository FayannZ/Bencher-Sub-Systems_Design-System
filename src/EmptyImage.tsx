import { forwardRef, type ComponentPropsWithoutRef } from "react";
import { emptyImages } from "./generated/empty-images.js";
import { closedJobImageSizes, defaultClosedJobSize } from "./generated/closed-job.js";

export { emptyImages, closedJobImageSizes };
export type EmptyImageType = keyof typeof emptyImages;
export type ClosedJobImageSize = keyof typeof closedJobImageSizes;
type ImageProps = Omit<ComponentPropsWithoutRef<"img">, "type" | "src" | "srcSet" | "size">;
export type ClosedJobImageProps = ImageProps & { size?: ClosedJobImageSize };
export type EmptyImageProps = ImageProps & (
  | { type: EmptyImageType; size?: undefined }
  | { type: "closed-job"; size?: ClosedJobImageSize }
);

/** Use in Empty.image. The description normally carries the accessible text. */
export const EmptyImage = forwardRef<HTMLImageElement, EmptyImageProps>(function EmptyImage(
  { type, size, alt = "", ...props }, ref,
) {
  const preset = type === "closed-job" ? size ?? defaultClosedJobSize : undefined;
  const dimensions = preset && props.width == null && props.height == null ? closedJobImageSizes[preset] : undefined;
  return <img {...dimensions} {...props} ref={ref} data-bencher-empty-image={type}
    data-bencher-empty-size={preset} src={emptyImages[type]} alt={alt} />;
});

/** Figma Empty Image / Closed Job. The default variant is the card artwork. */
export const ClosedJobImage = forwardRef<HTMLImageElement, ClosedJobImageProps>(function ClosedJobImage(
  { size = defaultClosedJobSize, ...props }, ref,
) {
  return <EmptyImage {...props} ref={ref} type="closed-job" size={size} />;
});
