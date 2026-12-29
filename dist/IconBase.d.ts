import { type ComponentPropsWithoutRef, type ForwardRefExoticComponent, type RefAttributes } from "react";
export interface NamedIconProps extends Omit<ComponentPropsWithoutRef<"span">, "name"> {
    size?: number | string;
    label?: string;
}
export type NamedIcon = ForwardRefExoticComponent<NamedIconProps & RefAttributes<HTMLSpanElement>>;
export declare function defaultIconSize(asset: string): "var(--bencher-icon-size, var(--bencher-slot-icon-size, var(--ws-icon-size-28, 28px)))" | "var(--bencher-icon-size, var(--bencher-slot-icon-size, 20px))";
export declare function createIcon(asset: string, url: string): NamedIcon;
