import { jsx as _jsx } from "react/jsx-runtime";
import { forwardRef } from "react";
import { emptyImages } from "./generated/empty-images.js";
export { emptyImages };
/** Use in Empty.image. The description normally carries the accessible text. */
export const EmptyImage = forwardRef(function EmptyImage({ type, alt = "", ...props }, ref) {
    return _jsx("img", { ...props, ref: ref, "data-bencher-empty-image": type, src: emptyImages[type], alt: alt });
});
