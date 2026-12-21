import { type ComponentPropsWithoutRef, type ReactNode } from "react";
import { workspaceMetrics } from "./generated/workspace.js";
type DivProps = ComponentPropsWithoutRef<"div">;
type ButtonProps = ComponentPropsWithoutRef<"button">;
export interface NavbarItemProps extends Omit<ButtonProps, "children"> {
    label: string;
    icon?: ReactNode;
    selected?: boolean;
    collapsed?: boolean;
}
export declare function NavbarItem({ label, icon, selected, collapsed, className, ...props }: NavbarItemProps): import("react").JSX.Element;
export interface NavbarEntry {
    key: string;
    label: string;
    icon?: ReactNode;
    disabled?: boolean;
}
export interface NavbarProps extends Omit<DivProps, "onSelect"> {
    items: readonly NavbarEntry[];
    selectedKey?: string;
    defaultSelectedKey?: string;
    onSelect?: (key: string) => void;
    /** Replaces the complete PixelArrow and Bencher AI lockup. */
    brand?: ReactNode;
    /** Account control, typically a 24px avatar button. Visible at all rail widths. */
    account?: ReactNode;
    /** Name and role tag alongside the account control on the 224px rail only. */
    accountDetails?: ReactNode;
    /** Limit a collapsed rail to 60px, preserving the narrower 52px mobile width. */
    collapsed?: boolean;
    onCollapsedChange?: (value: boolean) => void;
    width?: typeof workspaceMetrics.rail[keyof typeof workspaceMetrics.rail];
    compactHeight?: boolean;
}
export declare function Navbar({ items, brand, account, accountDetails, selectedKey, defaultSelectedKey, onSelect, collapsed, onCollapsedChange, width, compactHeight, style, className, children, ...props }: NavbarProps): import("react").JSX.Element;
export { Navbar as WorkspaceSidebar };
export type WorkspaceSidebarProps = NavbarProps;
export declare function WorkspaceGrid({ className, ...props }: DivProps): import("react").JSX.Element;
export declare function WorkspaceDocumentButton({ children, className, ...props }: ButtonProps): import("react").JSX.Element;
/** The host resolves the page before render. Keep overlays and filters out of pageId. */
export type WorkspacePage = {
    level: "primary";
    menuKey: string;
} | {
    level: "secondary";
    menuKey: string;
    pageId: string;
} | {
    level: "hidden";
};
/** Opt-in navigation policy for a persistent WS/TF shell. Never key the editor by collapsed. */
export declare function useWorkspaceNavbar(page: WorkspacePage): {
    selectedKey: string | undefined;
    collapsed: boolean;
    onCollapsedChange(next: boolean): void;
};
export interface WorkspaceLayoutProps extends DivProps {
    navigation: Omit<NavbarProps, "width" | "collapsed" | "onCollapsedChange">;
    collapsed?: boolean;
    defaultCollapsed?: boolean;
    onCollapsedChange?: (value: boolean) => void;
    documentButton?: ReactNode;
    grid?: boolean;
}
export declare function WorkspaceLayout({ navigation, collapsed, defaultCollapsed, onCollapsedChange, documentButton, grid, className, children, ...props }: WorkspaceLayoutProps): import("react").JSX.Element;
export declare function FilterRow({ children, className, ...props }: DivProps): import("react").JSX.Element;
export interface WorkspaceCourseCoverProps extends DivProps {
    chapter?: ReactNode;
    heading: ReactNode;
    series?: ReactNode;
    points?: readonly ReactNode[];
    caption?: ReactNode;
}
export declare function WorkspaceCourseCover({ chapter, heading, series, points, caption, children, className, ...props }: WorkspaceCourseCoverProps): import("react").JSX.Element;
export interface WorkspaceCourseOutlineProps extends DivProps {
    label?: ReactNode;
    progress?: ReactNode;
    expanded?: boolean;
    onExpandedChange?: (expanded: boolean) => void;
}
export declare function WorkspaceCourseOutline({ label, progress, expanded, onExpandedChange, children, className, ...props }: WorkspaceCourseOutlineProps): import("react").JSX.Element;
export interface WorkspaceCourseProps extends DivProps {
    heading?: ReactNode;
    outline: ReactNode;
    outlineLabel?: string;
    progress?: ReactNode;
    references?: ReactNode;
}
export declare function WorkspaceCourse({ heading, outline, outlineLabel, progress, references, children, className, ...props }: WorkspaceCourseProps): import("react").JSX.Element;
