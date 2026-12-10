import { type ReactNode } from "react";
import { type ButtonProps as AntButtonProps } from "antd";
export interface ButtonProps extends AntButtonProps {
    startIcon?: ReactNode;
    endIcon?: ReactNode;
}
export declare const Button: import("react").ForwardRefExoticComponent<ButtonProps & import("react").RefAttributes<HTMLAnchorElement | HTMLButtonElement>> & {
    Group: import("react").FC<import("antd/es/button/ButtonGroup.js").ButtonGroupProps>;
};
