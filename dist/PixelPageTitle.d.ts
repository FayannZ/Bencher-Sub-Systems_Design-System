import { type ComponentPropsWithoutRef } from "react";
export declare function shadowRows(mask: ImageData, first: boolean, last: boolean): number[][];
export interface PixelPageTitleProps extends Pick<ComponentPropsWithoutRef<"h1">, "className" | "id" | "lang"> {
    children: string;
}
/** A single semantic heading. The decorative canvas never contains the readable copy. */
export declare const PixelPageTitle: import("react").ForwardRefExoticComponent<PixelPageTitleProps & import("react").RefAttributes<HTMLHeadingElement>>;
