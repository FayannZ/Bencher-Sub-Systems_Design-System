import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { Children, Fragment, isValidElement, useEffect, useState } from "react";
import { Chevron } from "./Chevron.js";
import { BookOpenIcon, PanelLeftCloseIcon, PanelLeftOpenIcon, BookOpenSolidIcon } from "./generated/named-icons.js";
import { PixelArrow } from "./Brand.js";
import { workspaceMetrics } from "./generated/workspace.js";
const cx = (name, other) => other ? name + " " + other : name;
export function NavbarItem({ label, icon = _jsx(BookOpenSolidIcon, { size: 20 }), selected, collapsed, className, ...props }) {
    return _jsxs("button", { type: "button", "aria-label": label, "aria-current": selected ? "page" : undefined, title: label, ...props, "data-collapsed": collapsed || undefined, className: cx("bencher-nav-item", className), children: [_jsx("span", { "aria-hidden": "true", children: icon }), _jsx("span", { children: label })] });
}
export function Navbar({ items, brand, account, accountDetails, selectedKey, defaultSelectedKey, onSelect, collapsed, onCollapsedChange, width, compactHeight, style, className, children, ...props }) {
    const [current, setCurrent] = useState(defaultSelectedKey);
    const folded = collapsed ?? (width === workspaceMetrics.rail.folded || width === workspaceMetrics.rail.mobile);
    const toggleLabel = folded ? "展开侧栏" : "收起侧栏";
    return _jsxs("div", { ...props, className: cx("bencher-navbar", className), "data-short": compactHeight || undefined, "data-collapsed": folded || undefined, style: { width, ...style }, children: [_jsx("div", { className: "bn-brand", "data-default-brand": brand == null || undefined, role: brand == null ? "img" : undefined, "aria-label": brand == null ? "Bencher AI" : undefined, children: brand ?? _jsxs(_Fragment, { children: [_jsx(PixelArrow, { className: "bn-logo", width: 28, height: 28, "aria-hidden": "true" }), _jsx("span", { className: "bn-wordmark", children: "Bencher AI" })] }) }), _jsxs("nav", { children: [items.map(({ key, ...item }) => (_jsx(NavbarItem, { ...item, selected: (selectedKey ?? current) === key, collapsed: folded, onClick: () => { if (selectedKey === undefined)
                            setCurrent(key); onSelect?.(key); } }, key))), children] }), (account != null || onCollapsedChange) && _jsxs("div", { className: "bn-footer", children: [_jsxs("div", { className: "bn-identity", children: [account, accountDetails != null && _jsx("div", { className: "bn-account-details", children: accountDetails })] }), onCollapsedChange && _jsx("button", { type: "button", "aria-label": toggleLabel, title: toggleLabel, "aria-expanded": !folded, onClick: () => onCollapsedChange(!folded), children: folded ? _jsx(PanelLeftOpenIcon, { size: 14 }) : _jsx(PanelLeftCloseIcon, { size: 14 }) })] })] });
}
export { Navbar as WorkspaceSidebar };
export function WorkspaceGrid({ className, ...props }) {
    return _jsx("div", { "aria-hidden": "true", ...props, className: cx("bencher-ws-grid", className) });
}
export function WorkspaceDocumentButton({ children, className, ...props }) {
    return _jsx("button", { type: "button", "aria-label": "\u6587\u6863\u5165\u53E3", ...props, className: cx("bencher-ws-doc", className), children: children ?? _jsx(BookOpenIcon, { size: 18 }) });
}
/** Opt-in navigation policy for a persistent WS/TF shell. Never key the editor by collapsed. */
export function useWorkspaceNavbar(page) {
    const [primary, setPrimary] = useState(false);
    const id = page.level === "secondary" ? page.pageId : null;
    const [visit, setVisit] = useState({ id, collapsed: true });
    // Reset during render so SSR, deep links and A → B → A all start folded.
    if (visit.id !== id)
        setVisit({ id, collapsed: true });
    useEffect(() => {
        if (id === null)
            return;
        // Restoring a document from the back/forward cache does not remount React.
        function restore(event) {
            if (event.persisted)
                setVisit({ id, collapsed: true });
        }
        window.addEventListener("pageshow", restore);
        return () => window.removeEventListener("pageshow", restore);
    }, [id]);
    return {
        selectedKey: page.level === "hidden" ? undefined : page.menuKey,
        collapsed: id === null ? primary : visit.id !== id || visit.collapsed,
        onCollapsedChange(next) {
            if (id !== null)
                setVisit({ id, collapsed: next });
            else if (page.level === "primary")
                setPrimary(next);
        },
    };
}
export function WorkspaceLayout({ navigation, collapsed, defaultCollapsed = false, onCollapsedChange, documentButton, grid = true, className, children, ...props }) {
    const [state, setState] = useState(defaultCollapsed);
    const folded = collapsed ?? state;
    return _jsx("div", { ...props, className: cx("bencher-workspace", className), children: _jsxs("div", { className: "bn-shell", "data-folded": folded, children: [grid && _jsx(WorkspaceGrid, {}), _jsx(Navbar, { ...navigation, collapsed: folded, onCollapsedChange: next => {
                        if (collapsed === undefined)
                            setState(next);
                        onCollapsedChange?.(next);
                    } }), _jsx("main", { className: "bn-main", children: _jsx("div", { className: "bn-content", children: children }) }), documentButton] }) });
}
// Count the top-level visible controls. An Input.Search with an attached button is one control.
function controls(children) {
    return Children.toArray(children).flatMap(child => {
        if (!isValidElement(child))
            return [child];
        if (child.type === Fragment)
            return controls(child.props.children);
        if (child.props.hidden || child.props.style?.display === "none")
            return [];
        return [child];
    });
}
export function FilterRow({ children, className, ...props }) {
    const items = controls(children);
    return _jsx("div", { ...props, className: cx("bencher-filter-row", className), "data-equal": items.length >= workspaceMetrics.filterMinCount, children: items });
}
// The chapter artwork scales as one 16:9 composition. Keep text selectable.
export function WorkspaceCourseCover({ chapter, heading, series, points = [], caption, children, className, ...props }) {
    return _jsxs("div", { ...props, className: cx("bencher-course-cover", className), children: [_jsx("div", { className: "bn-cover-series", children: series }), _jsx("div", { className: "bn-cover-chapter", children: chapter }), _jsx("div", { className: "bn-cover-heading", children: heading }), _jsx("ol", { children: points.map((point, index) => _jsx("li", { children: point }, index)) }), caption != null && _jsx("div", { className: "bn-cover-caption", children: caption }), children] });
}
export function WorkspaceCourseOutline({ label = "课程目录", progress, expanded, onExpandedChange, children, className, ...props }) {
    const [choice, setChoice] = useState();
    const open = expanded ?? choice;
    const trigger = (desktop) => {
        const shown = open ?? desktop;
        return _jsxs("button", { type: "button", className: desktop ? "bn-wide-toggle" : "bn-narrow-toggle", "aria-expanded": shown, onClick: () => {
                if (expanded === undefined)
                    setChoice(!shown);
                onExpandedChange?.(!shown);
            }, children: [_jsx(Chevron, { textStyle: "Base" }), _jsx("span", { children: label }), progress] });
    };
    return _jsxs("div", { ...props, className: cx("bencher-course-outline", className), "data-expanded": open, children: [trigger(true), trigger(false), _jsx("div", { className: "bn-chapters", children: children })] });
}
export function WorkspaceCourse({ heading, outline, outlineLabel = "课程目录", progress, references, children, className, ...props }) {
    return _jsxs("div", { ...props, className: cx("bencher-course", className), children: [heading, _jsxs("div", { className: "bn-course-columns", children: [_jsx("aside", { children: _jsx(WorkspaceCourseOutline, { label: outlineLabel, progress: progress, children: outline }) }), _jsx("section", { children: children }), references != null && _jsx("aside", { className: "bn-references", children: references })] })] });
}
