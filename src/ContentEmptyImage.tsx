import { forwardRef, useSyncExternalStore, type ComponentPropsWithoutRef } from "react";
import { contentEmptyImageSizes, defaultContentEmptySize, contentEmptyImageUrl } from "./generated/content-empty.js";

export { contentEmptyImageSizes };
export type ContentEmptyImageSize = keyof typeof contentEmptyImageSizes;

/** Space left for the illustration after reserving copy, actions and their gaps. */
export interface ContentEmptySpace {
  width: number;
  height: number;
}

export interface ContentEmptyImageProps extends Omit<ComponentPropsWithoutRef<"img">,
  "src" | "srcSet" | "sizes" | "size" | "width" | "height"> {
  size?: ContentEmptyImageSize;
  available?: ContentEmptySpace;
}

const sizes = ["page", "panel", "card"] as const;
const pageBreakpoint = 768;

export function contentEmptyImageSize(
  size: ContentEmptyImageSize,
  available?: ContentEmptySpace,
  viewportWidth = Infinity,
): ContentEmptyImageSize | null {
  const first = size === "page" && viewportWidth < pageBreakpoint ? "panel" : size;
  if (!available) return first;
  return sizes.slice(sizes.indexOf(first)).find(key => {
    const { width, height } = contentEmptyImageSizes[key];
    return width <= available.width && height <= available.height;
  }) ?? null;
}

function subscribe(onChange: () => void) {
  const query = window.matchMedia?.(`(width < ${pageBreakpoint}px)`);
  query?.addEventListener("change", onChange);
  return () => query?.removeEventListener("change", onChange);
}

const viewport = () => window.innerWidth;
const serverViewport = () => Infinity;

/** Figma Empty Image / Content Empty. Use only for successfully loaded, empty content. */
export const ContentEmptyImage = forwardRef<HTMLImageElement, ContentEmptyImageProps>(function ContentEmptyImage(
  { size = defaultContentEmptySize, available, alt = "", ...props }, ref,
) {
  const viewportWidth = useSyncExternalStore(subscribe, viewport, serverViewport);
  const preset = contentEmptyImageSize(size, available, viewportWidth);
  // Hide AntD's fixed image slot as well when only the description fits.
  if (!preset) return <span data-bencher-empty-text-only="" hidden />;
  return <img {...props} {...contentEmptyImageSizes[preset]} ref={ref} alt={alt}
    data-bencher-empty-image="content-empty" data-bencher-empty-size={preset}
    src={contentEmptyImageUrl} />;
});
