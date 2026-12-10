import { type ComponentPropsWithoutRef, type ReactNode } from "react";
import { Layout } from "antd";
export interface PageLayoutProps extends Omit<ComponentPropsWithoutRef<typeof Layout>, "hasSider"> {
    header?: ReactNode;
    sidebar?: ReactNode;
    footer?: ReactNode;
    headerProps?: ComponentPropsWithoutRef<typeof Layout.Header>;
    siderProps?: ComponentPropsWithoutRef<typeof Layout.Sider>;
}
export declare const PageLayout: import("react").ForwardRefExoticComponent<PageLayoutProps & import("react").RefAttributes<HTMLElement>>;
