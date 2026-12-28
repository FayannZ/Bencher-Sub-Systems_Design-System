import { jsx as _jsx } from "react/jsx-runtime";
import { forwardRef, useSyncExternalStore } from "react";
import { contentEmptyImageSizes, defaultContentEmptySize, contentEmptyImageUrl } from "./generated/content-empty.js";
export { contentEmptyImageSizes };
const sizes = ["page", "panel", "card"];
const pageBreakpoint = 768;
export function contentEmptyImageSize(size, available, viewportWidth = Infinity) {
    const first = size === "page" && viewportWidth < pageBreakpoint ? "panel" : size;
    if (!available)
        return first;
    return sizes.slice(sizes.indexOf(first)).find(key => {
        const { width, height } = contentEmptyImageSizes[key];
        return width <= available.width && height <= available.height;
    }) ?? null;
}
function subscribe(onChange) {
    const query = window.matchMedia?.(`(width < ${pageBreakpoint}px)`);
    query?.addEventListener("change", onChange);
    return () => query?.removeEventListener("change", onChange);
}
const viewport = () => window.innerWidth;
const serverViewport = () => Infinity;
/** Figma Empty Image / Content Empty. Use only for successfully loaded, empty content. */
export const ContentEmptyImage = forwardRef(function ContentEmptyImage({ size = defaultContentEmptySize, available, alt = "", ...props }, ref) {
    const viewportWidth = useSyncExternalStore(subscribe, viewport, serverViewport);
    const preset = contentEmptyImageSize(size, available, viewportWidth);
    // Hide AntD's fixed image slot as well when only the description fits.
    if (!preset)
        return _jsx("span", { "data-bencher-empty-text-only": "", hidden: true });
    return _jsx("img", { ...props, ...contentEmptyImageSizes[preset], ref: ref, alt: alt, "data-bencher-empty-image": "content-empty", "data-bencher-empty-size": preset, src: contentEmptyImageUrl });
});
