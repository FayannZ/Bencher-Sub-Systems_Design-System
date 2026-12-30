import { forwardRef, type ComponentPropsWithoutRef } from "react";
import { brand } from "./generated/brand.js";

export type PixelArrowProps = Omit<ComponentPropsWithoutRef<"img">, "src">;
export const PixelArrow = forwardRef<HTMLImageElement, PixelArrowProps>(function PixelArrow(
  { alt = "", ...props }, ref,
) {
  return <img ref={ref} width={80} height={80} {...props} alt={alt} src={brand["pixel-arrow"]} />;
});

export type PixelBarProps = Pick<ComponentPropsWithoutRef<"img">, "className">;

/** Decorative marker for the primary page title. The heading owns the gap. */
export const PixelBar = forwardRef<HTMLImageElement, PixelBarProps>(function PixelBar(
  { className }, ref,
) {
  return <img ref={ref} className={className} src={brand["pixel-bar"]} width={100} height={4}
    alt="" aria-hidden="true" draggable={false}
    style={{ display: "block", flex: "none", width: "var(--bencher-title-measure, 100px)", height: 4, maxWidth: "none", pointerEvents: "none" }} />;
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
