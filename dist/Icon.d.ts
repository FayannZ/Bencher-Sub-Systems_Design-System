import { domainIcons } from "./generated/domain-icons.js";
import { iconAliases } from "./generated/icon-aliases.js";
import type { Asset } from "./generated/icons.js";
import { type NamedIconProps } from "./IconBase.js";
type ShortName<T> = T extends `lucide/${infer Icon}` ? Icon : never;
export type IconName = Asset | ShortName<Asset> | keyof typeof iconAliases;
export interface IconProps extends NamedIconProps {
    name: IconName;
}
export type DomainKey = keyof typeof domainIcons;
export declare function getDomainIconName(key?: string | null): IconName;
export declare const Icon: import("react").ForwardRefExoticComponent<IconProps & import("react").RefAttributes<HTMLSpanElement>>;
export {};
