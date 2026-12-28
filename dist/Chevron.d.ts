import { type ComponentPropsWithoutRef } from "react";
import { bencherIconSizes } from "./generated/icon-sizes.js";
export type ChevronTextStyle = keyof typeof bencherIconSizes.chevron;
export type ChevronDirection = "down" | "right" | "up";
export interface ChevronProps extends Omit<ComponentPropsWithoutRef<"svg">, "direction" | "children"> {
    textStyle?: ChevronTextStyle;
    direction?: ChevronDirection;
    label?: string;
}
export declare const Chevron: import("react").ForwardRefExoticComponent<ChevronProps & import("react").RefAttributes<SVGSVGElement>>;
