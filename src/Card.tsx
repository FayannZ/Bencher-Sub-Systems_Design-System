import { forwardRef } from "react";
import { Card as NativeCard, ConfigProvider, type CardProps as NativeProps } from "antd";

export type CardScale = "small" | "medium" | "large";
export interface CardSpace {
  /** Reserved space in CSS pixels, before content is laid out. */
  width?: number;
  height?: number;
  inner?: boolean;
  dense?: boolean;
}

export function cardSize({ width, height, inner, dense }: CardSpace): CardScale {
  if (inner || dense) return "small";
  function rank(value: number | undefined, medium: number, large: number) {
    if (value === undefined || !Number.isFinite(value) || value <= 0) return 1;
    return value < medium ? 0 : value < large ? 1 : 2;
  }
  return (["small", "medium", "large"] as const)[Math.min(rank(width, 320, 640), rank(height, 160, 360))];
}

export function cardGroupSize(cards: readonly [CardSpace, ...CardSpace[]]): CardScale {
  const sizes = cards.map(cardSize);
  return sizes.includes("small") ? "small" : sizes.includes("medium") ? "medium" : "large";
}

export type CardProps = Omit<NativeProps, "size"> & {
  size?: NativeProps["size"] | "large";
  /** Remove the body inset while keeping the header and actions intact. */
  noPadding?: boolean;
};

const Root = forwardRef<HTMLDivElement, CardProps>(function Card(
  { size, noPadding, className, ...props }, ref
) {
  const { componentSize } = ConfigProvider.useConfig();
  const scale = size ?? (props.type === "inner" ? "small" : componentSize);
  const suffix = scale === "small" ? "sm" : scale === "large" ? "lg" : "md";
  const classes = ["bencher-card", "bencher-card-" + suffix, noPadding && "bencher-card-flush", className];
  return <NativeCard {...props} ref={ref} className={classes.filter(Boolean).join(" ")}
    size={suffix === "sm" ? "small" : "medium"} />;
});

export const Card = Object.assign(Root, { Grid: NativeCard.Grid, Meta: NativeCard.Meta });
