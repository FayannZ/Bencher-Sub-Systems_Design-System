import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef } from "react";
import { Button as AntButton, ConfigProvider } from "antd";
const iconOnlySizes = { small: 14, middle: 16, medium: 16, large: 18 };
const SlottedButton = forwardRef(function Button({ startIcon, endIcon, children, style, ...props }, ref) {
    const { componentSize } = ConfigProvider.useConfig();
    const size = props.size ?? componentSize;
    const iconOnly = children == null || children === false || children === "";
    const iconSize = iconOnly ? iconOnlySizes[size ?? "medium"] : 16;
    const buttonStyle = { "--bencher-icon-size": iconSize + "px", ...style };
    const hasStart = startIcon != null && typeof startIcon !== "boolean";
    const hasEnd = endIcon != null && typeof endIcon !== "boolean";
    if (!hasStart && !hasEnd) {
        return _jsx(AntButton, { ...props, ref: ref, style: buttonStyle, children: children });
    }
    if (hasStart && hasEnd) {
        return (_jsxs(AntButton, { ...props, ref: ref, style: buttonStyle, icon: startIcon, iconPlacement: "start", children: [children, _jsx("span", { style: { display: "inline-flex", alignItems: "center" }, children: endIcon })] }));
    }
    return (_jsx(AntButton, { ...props, ref: ref, style: buttonStyle, icon: hasStart ? startIcon : endIcon, iconPlacement: hasStart ? "start" : "end", children: children }));
});
export const Button = Object.assign(SlottedButton, { Group: AntButton.Group });
