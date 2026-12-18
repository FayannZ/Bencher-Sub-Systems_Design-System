import { jsx as _jsx } from "react/jsx-runtime";
import { forwardRef } from "react";
import { Card as NativeCard, ConfigProvider } from "antd";
export function cardSize({ width, height, inner, dense }) {
    if (inner || dense)
        return "small";
    function rank(value, medium, large) {
        if (value === undefined || !Number.isFinite(value) || value <= 0)
            return 1;
        return value < medium ? 0 : value < large ? 1 : 2;
    }
    return ["small", "medium", "large"][Math.min(rank(width, 320, 640), rank(height, 160, 360))];
}
export function cardGroupSize(cards) {
    const sizes = cards.map(cardSize);
    return sizes.includes("small") ? "small" : sizes.includes("medium") ? "medium" : "large";
}
const Root = forwardRef(function Card({ size, noPadding, className, ...props }, ref) {
    const { componentSize } = ConfigProvider.useConfig();
    const scale = size ?? (props.type === "inner" ? "small" : componentSize);
    const suffix = scale === "small" ? "sm" : scale === "large" ? "lg" : "md";
    const classes = ["bencher-card", "bencher-card-" + suffix, noPadding && "bencher-card-flush", className];
    return _jsx(NativeCard, { ...props, ref: ref, className: classes.filter(Boolean).join(" "), size: suffix === "sm" ? "small" : "medium" });
});
export const Card = Object.assign(Root, { Grid: NativeCard.Grid, Meta: NativeCard.Meta });
