import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { forwardRef, useState } from "react";
import { Modal } from "antd";
import { guidePaths, signPaths } from "./guide-paths.js";
export function GuideArtwork() {
    return (_jsx("svg", { "aria-hidden": "true", width: "72", height: "72", viewBox: "4 3 72 72", className: "bn-guide-art", children: signPaths.map(([d, fill]) => (_jsx("path", { d: d, fill: fill, fillRule: "evenodd" }, d))) }));
}
export const GuideLauncher = forwardRef(function GuideLauncher({ className = "", children, ...props }, ref) {
    return (_jsx("button", { type: "button", "aria-label": "\u4E13\u5BB6\u5FC5\u8BFB", "aria-haspopup": "dialog", ...props, ref: ref, className: ("bencher-ws-doc " + className).trim(), children: children ?? _jsx(GuideArtwork, {}) }));
});
export function GuideIcon({ name }) {
    const { paths, viewBox } = guidePaths[name];
    return (_jsx("svg", { width: "24", height: "24", "aria-hidden": "true", viewBox: viewBox, children: paths.map(([d, fill]) => (_jsx("path", { d: d, fill: fill, fillRule: "evenodd" }, d))) }));
}
export function GuideDocumentRow({ title, description, icon, href }) {
    const glyph = typeof icon === "string" ? _jsx(GuideIcon, { name: icon }) : icon;
    return (_jsxs("a", { className: "bn-guide-row", href: href, target: "_blank", rel: "noopener noreferrer", children: [_jsx("span", { className: "bn-guide-icon", children: glyph }), _jsxs("span", { className: "bn-guide-copy", children: [_jsx("strong", { children: title }), _jsx("span", { children: description })] }), _jsx("svg", { "aria-hidden": "true", width: "16", height: "16", viewBox: "0 0 16 16", fill: "none", children: _jsx("path", { d: "M3.5 12.5l9-9m-8.5 0h8.5V12", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round" }) })] }));
}
export function GuideQRCode({ qrSrc, groupName }) {
    return qrSrc ? (_jsx("img", { className: "bn-guide-qr", width: "135", height: "135", alt: groupName + "反馈群二维码", src: qrSrc })) : (_jsx("span", { className: "bn-guide-pending", children: "\u8FD0\u8425\u5C1A\u672A\u53D1\u5E03\u53CD\u9988\u7FA4\u4E8C\u7EF4\u7801\u3002" }));
}
export function GuideFeedback({ groupName, qrSrc, channel = "使用微信或企业微信扫码加入", scope, hours, }) {
    return (_jsxs("aside", { className: "bn-guide-feedback", children: [_jsx("h3", { children: "\u626B\u7801\u52A0\u5165\u53CD\u9988\u7FA4" }), _jsx("div", { children: groupName }), _jsx(GuideQRCode, { groupName: groupName, qrSrc: qrSrc }), qrSrc && _jsx("strong", { children: channel }), (scope || hours) && (_jsxs("div", { className: "bn-guide-support", children: [scope, hours && (_jsxs("div", { className: "bn-guide-hours", children: [_jsxs("svg", { width: "16", height: "16", viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", "aria-hidden": "true", children: [_jsx("circle", { cx: "8", cy: "8", r: "6.25" }), _jsx("path", { d: "M8 4v4l3 1.5" })] }), "\u8FD0\u8425\u5728\u7EBF", _jsx("span", { children: hours })] }))] }))] }));
}
export function GuideContent({ documents, feedback, roleLabel, intro }) {
    const available = documents.filter((d) => /^https?:\/\//i.test(d.href.trim()) || /^[/#]/.test(d.href.trim()));
    return (_jsxs("div", { className: "bn-guide", children: [_jsxs("header", { className: "bn-guide-heading", children: [_jsxs("h2", { children: ["\u4E13\u5BB6\u5FC5\u8BFB", roleLabel && _jsx("span", { children: roleLabel })] }), _jsx("div", { children: intro ?? "开始工作前，请先阅读下方指南和规范。如有疑问，可扫码加入反馈群。" })] }), _jsxs("div", { className: "bn-guide-main", children: [_jsxs("section", { children: [_jsxs("div", { className: "bn-guide-summary", children: [_jsx("h3", { children: "\u6807\u51C6\u4E0E\u89C4\u8303" }), _jsxs("span", { children: [available.length, " \u4EFD\u6587\u6863"] })] }), available.length ? available.map((d) => _jsx(GuideDocumentRow, { ...d }, d.href)) : _jsx("p", { children: "\u6682\u65E0\u53EF\u7528\u6587\u6863" })] }), _jsx(GuideFeedback, { ...feedback })] })] }));
}
export function GuideModal({ open, onClose, ...content }) {
    return (_jsx(Modal, { open: open, centered: true, width: 1000, className: "bn-guide-dialog", "aria-label": "\u4E13\u5BB6\u5FC5\u8BFB", footer: null, onCancel: onClose, keyboard: true, children: _jsx(GuideContent, { ...content }) }));
}
export function WorkspaceGuide(props) {
    const [open, setOpen] = useState(false);
    return (_jsxs(_Fragment, { children: [_jsx(GuideLauncher, { onClick: () => setOpen(true), "aria-expanded": open }), _jsx(GuideModal, { ...props, open: open, onClose: () => setOpen(false) })] }));
}
