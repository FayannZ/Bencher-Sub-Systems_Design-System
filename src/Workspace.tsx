import { Children, Fragment, isValidElement, useEffect, useState, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { Chevron } from "./Chevron.js";
import { BookOpenIcon, PanelLeftCloseIcon, PanelLeftOpenIcon, BookOpenSolidIcon } from "./generated/named-icons.js";
import { PixelArrow } from "./Brand.js";
import { workspaceMetrics } from "./generated/workspace.js";

type DivProps = ComponentPropsWithoutRef<"div">;
type ButtonProps = ComponentPropsWithoutRef<"button">;
const cx = (name: string, other?: string) => other ? name + " " + other : name;

export interface NavbarItemProps extends Omit<ButtonProps, "children"> {
  label: string;
  icon?: ReactNode;
  selected?: boolean;
  collapsed?: boolean;
}
export function NavbarItem({ label, icon = <BookOpenSolidIcon size={20} />, selected, collapsed,
  className, ...props }: NavbarItemProps) {
  return <button type="button" aria-label={label} aria-current={selected ? "page" : undefined}
    title={label} {...props} data-collapsed={collapsed || undefined} className={cx("bencher-nav-item", className)}>
    <span aria-hidden="true">{icon}</span><span>{label}</span>
  </button>;
}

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

export function Navbar({ items, brand, account, accountDetails, selectedKey, defaultSelectedKey, onSelect, collapsed,
  onCollapsedChange, width, compactHeight, style, className, children, ...props }: NavbarProps) {
  const [current, setCurrent] = useState(defaultSelectedKey);
  const folded = collapsed ?? (width === workspaceMetrics.rail.folded || width === workspaceMetrics.rail.mobile);
  const toggleLabel = folded ? "展开侧栏" : "收起侧栏";
  return <div {...props} className={cx("bencher-navbar", className)} data-short={compactHeight || undefined}
    data-collapsed={folded || undefined} style={{ width, ...style }}>
    <div className="bn-brand" data-default-brand={brand == null || undefined}
      role={brand == null ? "img" : undefined} aria-label={brand == null ? "Bencher AI" : undefined}>
      {brand ?? <>
        <PixelArrow className="bn-logo" width={28} height={28} aria-hidden="true" />
        <span className="bn-wordmark">Bencher AI</span>
      </>}
    </div>
    <nav>{items.map(({key, ...item}) => (
      <NavbarItem key={key} {...item} selected={(selectedKey ?? current) === key} collapsed={folded}
        onClick={() => { if (selectedKey === undefined) setCurrent(key); onSelect?.(key); }} />
    ))}{children}</nav>
    {(account != null || onCollapsedChange) && <div className="bn-footer">
      <div className="bn-identity">
        {account}
        {accountDetails != null && <div className="bn-account-details">{accountDetails}</div>}
      </div>
      {onCollapsedChange && <button type="button" aria-label={toggleLabel} title={toggleLabel} aria-expanded={!folded}
        onClick={() => onCollapsedChange(!folded)}>
        {folded ? <PanelLeftOpenIcon size={14} /> : <PanelLeftCloseIcon size={14} />}
      </button>}
    </div>}
  </div>;
}
export { Navbar as WorkspaceSidebar };
export type WorkspaceSidebarProps = NavbarProps;

export function WorkspaceGrid({ className, ...props }: DivProps) {
  return <div aria-hidden="true" {...props} className={cx("bencher-ws-grid", className)} />;
}
export function WorkspaceDocumentButton({ children, className, ...props }: ButtonProps) {
  return <button type="button" aria-label="文档入口" {...props} className={cx("bencher-ws-doc", className)}>
    {children ?? <BookOpenIcon size={18} />}
  </button>;
}
/** The host resolves the page before render. Keep overlays and filters out of pageId. */
export type WorkspacePage =
  | { level: "primary"; menuKey: string }
  | { level: "secondary"; menuKey: string; pageId: string }
  | { level: "hidden" };

/** Opt-in navigation policy for a persistent WS/TF shell. Never key the editor by collapsed. */
export function useWorkspaceNavbar(page: WorkspacePage) {
  const [primary, setPrimary] = useState(false);
  const id = page.level === "secondary" ? page.pageId : null;
  const [visit, setVisit] = useState({ id, collapsed: true });
  // Reset during render so SSR, deep links and A → B → A all start folded.
  if (visit.id !== id) setVisit({ id, collapsed: true });

  useEffect(() => {
    if (id === null) return;
    // Restoring a document from the back/forward cache does not remount React.
    function restore(event: PageTransitionEvent) {
      if (event.persisted) setVisit({ id, collapsed: true });
    }
    window.addEventListener("pageshow", restore);
    return () => window.removeEventListener("pageshow", restore);
  }, [id]);

  return {
    selectedKey: page.level === "hidden" ? undefined : page.menuKey,
    collapsed: id === null ? primary : visit.id !== id || visit.collapsed,
    onCollapsedChange(next: boolean) {
      if (id !== null) setVisit({ id, collapsed: next });
      else if (page.level === "primary") setPrimary(next);
    },
  };
}

export interface WorkspaceLayoutProps extends DivProps {
  navigation: Omit<NavbarProps, "width" | "collapsed" | "onCollapsedChange">;
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (value: boolean) => void;
  documentButton?: ReactNode;
  grid?: boolean;
}
export function WorkspaceLayout({ navigation, collapsed, defaultCollapsed = false, onCollapsedChange,
  documentButton, grid = true, className, children, ...props }: WorkspaceLayoutProps) {
  const [state, setState] = useState(defaultCollapsed);
  const folded = collapsed ?? state;
  return <div {...props} className={cx("bencher-workspace", className)}>
    <div className="bn-shell" data-folded={folded}>
      {grid && <WorkspaceGrid />}
      <Navbar {...navigation} collapsed={folded} onCollapsedChange={next => {
        if (collapsed === undefined) setState(next);
        onCollapsedChange?.(next);
      }} />
      <main className="bn-main"><div className="bn-content">{children}</div></main>
      {documentButton}
    </div>
  </div>;
}

// Count the top-level visible controls. An Input.Search with an attached button is one control.
function controls(children: ReactNode): ReactNode[] {
  return Children.toArray(children).flatMap(child => {
    if (!isValidElement<DivProps>(child)) return [child];
    if (child.type === Fragment) return controls(child.props.children);
    if (child.props.hidden || child.props.style?.display === "none") return [];
    return [child];
  });
}
export function FilterRow({ children, className, ...props }: DivProps) {
  const items = controls(children);
  return <div {...props} className={cx("bencher-filter-row", className)}
    data-equal={items.length >= workspaceMetrics.filterMinCount}>{items}</div>;
}

export interface WorkspaceCourseCoverProps extends DivProps {
  chapter?: ReactNode;
  heading: ReactNode;
  series?: ReactNode;
  points?: readonly ReactNode[];
  caption?: ReactNode;
}

// The chapter artwork scales as one 16:9 composition. Keep text selectable.
export function WorkspaceCourseCover({ chapter, heading, series, points = [], caption, children,
  className, ...props }: WorkspaceCourseCoverProps) {
  return <div {...props} className={cx("bencher-course-cover", className)}>
    <div className="bn-cover-series">{series}</div>
    <div className="bn-cover-chapter">{chapter}</div>
    <div className="bn-cover-heading">{heading}</div>
    <ol>{points.map((point, index) => <li key={index}>{point}</li>)}</ol>
    {caption != null && <div className="bn-cover-caption">{caption}</div>}
    {children}
  </div>;
}

export interface WorkspaceCourseOutlineProps extends DivProps {
  label?: ReactNode;
  progress?: ReactNode;
  expanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
}

export function WorkspaceCourseOutline({ label = "课程目录", progress, expanded, onExpandedChange,
  children, className, ...props }: WorkspaceCourseOutlineProps) {
  const [choice, setChoice] = useState<boolean>();
  const open = expanded ?? choice;
  const trigger = (desktop: boolean) => {
    const shown = open ?? desktop;
    return <button type="button" className={desktop ? "bn-wide-toggle" : "bn-narrow-toggle"}
      aria-expanded={shown} onClick={() => {
        if (expanded === undefined) setChoice(!shown);
        onExpandedChange?.(!shown);
      }}>
      <Chevron textStyle="Base" /><span>{label}</span>{progress}
    </button>;
  };
  return <div {...props} className={cx("bencher-course-outline", className)} data-expanded={open}>
    {trigger(true)}{trigger(false)}
    <div className="bn-chapters">{children}</div>
  </div>;
}

export interface WorkspaceCourseProps extends DivProps {
  heading?: ReactNode;
  outline: ReactNode;
  outlineLabel?: string;
  progress?: ReactNode;
  references?: ReactNode;
}
export function WorkspaceCourse({ heading, outline, outlineLabel = "课程目录", progress, references, children,
  className, ...props }: WorkspaceCourseProps) {
  return <div {...props} className={cx("bencher-course", className)}>
    {heading}
    <div className="bn-course-columns">
      <aside>
        <WorkspaceCourseOutline label={outlineLabel} progress={progress}>{outline}</WorkspaceCourseOutline>
      </aside>
      <section>{children}</section>
      {references != null && <aside className="bn-references">{references}</aside>}
    </div>
  </div>;
}
