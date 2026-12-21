import { iconAliases } from "./generated/icon-aliases.js";
import type { Asset } from "./generated/icons.js";
import type { NamedIconProps } from "./IconBase.js";
type ShortName<T> = T extends `lucide/${infer Icon}` ? Icon : never;
export type IconName = Asset | ShortName<Asset> | keyof typeof iconAliases;
export interface IconProps extends NamedIconProps {
    name: IconName;
}
export declare const Icon: import("react").ForwardRefExoticComponent<IconProps & import("react").RefAttributes<HTMLSpanElement>>;
export {};
