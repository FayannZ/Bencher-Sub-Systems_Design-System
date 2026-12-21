import { type ComponentPropsWithoutRef, type ForwardRefExoticComponent, type RefAttributes } from "react";
export interface NamedIconProps extends Omit<ComponentPropsWithoutRef<"span">, "name"> {
    size?: number | string;
    label?: string;
}
export type NamedIcon = ForwardRefExoticComponent<NamedIconProps & RefAttributes<HTMLSpanElement>>;
export declare function createIcon(asset: string, url: string): NamedIcon;
