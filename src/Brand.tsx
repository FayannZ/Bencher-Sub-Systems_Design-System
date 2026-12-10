import { forwardRef, type ComponentPropsWithoutRef } from "react";
import { brand } from "./generated/brand.js";

export type PixelArrowProps = Omit<ComponentPropsWithoutRef<"img">, "src">;
export const PixelArrow = forwardRef<HTMLImageElement, PixelArrowProps>(function PixelArrow(
  { alt = "", ...props }, ref,
) {
  return <img ref={ref} width={80} height={80} {...props} alt={alt} src={brand["pixel-arrow"]} />;
});

export interface HeroGridTileProps extends Omit<ComponentPropsWithoutRef<"span">, "children"> {
  active?: boolean;
}
export const HeroGridTile = forwardRef<HTMLSpanElement, HeroGridTileProps>(function HeroGridTile(
  { active, className, ...props }, ref,
) {
  return <span {...props} ref={ref} data-active={active} className={["bencher-hero-grid-tile", className].filter(Boolean).join(" ")}>
    <img alt="" width={48} height={48} src={brand["hero-tile-idle"]} />
    <img alt="" width={48} height={48} src={brand["hero-tile-active"]} />
  </span>;
});
