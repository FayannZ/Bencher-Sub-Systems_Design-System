import { type ComponentPropsWithoutRef } from "react";
export type PixelArrowProps = Omit<ComponentPropsWithoutRef<"img">, "src">;
export declare const PixelArrow: import("react").ForwardRefExoticComponent<PixelArrowProps & import("react").RefAttributes<HTMLImageElement>>;
export interface HeroGridTileProps extends Omit<ComponentPropsWithoutRef<"span">, "children"> {
    active?: boolean;
}
export declare const HeroGridTile: import("react").ForwardRefExoticComponent<HeroGridTileProps & import("react").RefAttributes<HTMLSpanElement>>;
