import { type ComponentPropsWithoutRef } from "react";
export interface PixelPageTitleProps extends Pick<ComponentPropsWithoutRef<"h1">, "className" | "id" | "lang"> {
    children: string;
}
/** One semantic heading and one decorative underline below the final line. */
export declare const PixelPageTitle: import("react").ForwardRefExoticComponent<PixelPageTitleProps & import("react").RefAttributes<HTMLHeadingElement>>;
