import { jsx as _jsx } from "react/jsx-runtime";
import { forwardRef } from "react";
import { emptyImages } from "./generated/empty-images.js";
import { closedJobImageSizes, defaultClosedJobSize } from "./generated/closed-job.js";
export { emptyImages, closedJobImageSizes };
/** Use in Empty.image. The description normally carries the accessible text. */
export const EmptyImage = forwardRef(function EmptyImage({ type, size, alt = "", ...props }, ref) {
    const preset = type === "closed-job" ? size ?? defaultClosedJobSize : undefined;
    const dimensions = preset && props.width == null && props.height == null ? closedJobImageSizes[preset] : undefined;
    return _jsx("img", { ...dimensions, ...props, ref: ref, "data-bencher-empty-image": type, "data-bencher-empty-size": preset, src: emptyImages[type], alt: alt });
});
/** Figma Empty Image / Closed Job. The default variant is the card artwork. */
export const ClosedJobImage = forwardRef(function ClosedJobImage({ size = defaultClosedJobSize, ...props }, ref) {
    return _jsx(EmptyImage, { ...props, ref: ref, type: "closed-job", size: size });
});
