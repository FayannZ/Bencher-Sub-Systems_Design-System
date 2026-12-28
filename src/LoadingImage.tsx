import { forwardRef, type ComponentPropsWithoutRef } from "react";
import { loadingImageSizes, loadingImageUrl } from "./generated/loading-image.js";

export type LoadingImageSize = keyof typeof loadingImageSizes;
export interface LoadingImageProps extends Omit<ComponentPropsWithoutRef<"img">, "src" | "srcSet" | "width" | "height" | "sizes"> {
  size?: LoadingImageSize;
}

/** Bencher loading illustration. Use the surrounding status element for announcements. */
export const LoadingImage = forwardRef<HTMLImageElement, LoadingImageProps>(function LoadingImage(
  { size = "page", alt = "", ...props }, ref,
) {
  const [width, height] = loadingImageSizes[size];
  return <img {...props} ref={ref} alt={alt} data-bencher-loading={size}
    src={loadingImageUrl} width={width} height={height} />;
});
