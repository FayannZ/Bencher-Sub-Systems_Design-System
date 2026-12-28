import { jsx as _jsx } from "react/jsx-runtime";
import { forwardRef } from "react";
import { loadingImageSizes, loadingImageUrl } from "./generated/loading-image.js";
/** Bencher loading illustration. Use the surrounding status element for announcements. */
export const LoadingImage = forwardRef(function LoadingImage({ size = "page", alt = "", ...props }, ref) {
    const [width, height] = loadingImageSizes[size];
    return _jsx("img", { ...props, ref: ref, alt: alt, "data-bencher-loading": size, src: loadingImageUrl, width: width, height: height });
});
