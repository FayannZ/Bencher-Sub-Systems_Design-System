import { type ComponentPropsWithoutRef } from "react";
import { icons } from "./generated/icons.js";
export type IconName = keyof typeof icons;
export interface IconProps extends ComponentPropsWithoutRef<"span"> {
    name: IconName;
    size?: number | string;
    label?: string;
}
export declare const Icon: import("react").ForwardRefExoticComponent<IconProps & import("react").RefAttributes<HTMLSpanElement>>;
