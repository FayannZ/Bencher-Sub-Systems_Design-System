import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef } from "react";
import { Layout, theme } from "antd";
export const PageLayout = forwardRef(function PageLayout({ header, sidebar, footer, headerProps, siderProps, children, ...layoutProps }, ref) {
    const { token } = theme.useToken();
    return (_jsxs(Layout, { ...layoutProps, ref: ref, children: [header != null && (_jsx(Layout.Header, { ...headerProps, style: { backgroundColor: token.colorBgContainer, color: token.colorText, ...headerProps?.style }, children: header })), _jsxs(Layout, { hasSider: sidebar != null, children: [sidebar != null && (_jsx(Layout.Sider, { theme: "light", width: "var(--ws-sidebar-width)", ...siderProps, children: sidebar })), _jsx(Layout.Content, { children: children })] }), footer != null && _jsx(Layout.Footer, { children: footer })] }));
});
