import { type ComponentPropsWithoutRef } from "react";
import { icons } from "./generated/icons.js";
import { iconAliases } from "./generated/icon-aliases.js";
type Asset = keyof typeof icons;
type ShortName<T> = T extends `lucide/${infer Icon}` ? Icon : never;
export type IconName = Asset | ShortName<Asset> | keyof typeof iconAliases;
export interface IconProps extends ComponentPropsWithoutRef<"span"> {
    name: IconName;
    size?: number | string;
    label?: string;
}
export declare const Icon: import("react").ForwardRefExoticComponent<IconProps & import("react").RefAttributes<HTMLSpanElement>>;
export {};
