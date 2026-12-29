import { cloneElement, forwardRef, Fragment, isValidElement, useContext, type ComponentRef, type CSSProperties, type ReactNode } from "react";
import { Button as AntButton, ConfigProvider, type ButtonProps as AntButtonProps } from "antd";
import { dataRuns } from "./Typography.js";
import { buttonSizes } from "./generated/button-sizes.js";

export interface ButtonProps extends AntButtonProps {
  startIcon?: ReactNode;
  endIcon?: ReactNode;
}

const endSlotStyle = {
  display: "inline-flex",
  alignItems: "center",
  "--bencher-icon-size": "var(--bencher-label-icon)",
  fontSize: "var(--bencher-icon-size)",
} as CSSProperties;

function buttonScale(size: ButtonProps["size"]) {
  return size === "large" || size === "small" ? size : "middle";
}

// Format inline labels without rendering, cloning or interpreting custom components.
function formatLabel(value: ReactNode): ReactNode {
  if (typeof value === "string" || typeof value === "number") return dataRuns(String(value), true);
  if (Array.isArray(value)) return value.map(formatLabel);
  if (isValidElement<{ children?: ReactNode; className?: string; style?: CSSProperties }>(value)
      && (value.type === Fragment || value.type === "span")) {
    const { children, className, style } = value.props;
    if (children == null || style?.fontWeight != null || /\bbencher-(?:btn-cjk|numeric)\b/.test(className ?? "")) return value;
    const formatted = formatLabel(children);
    if (formatted !== children) return cloneElement(value, {}, formatted);
  }
  return value;
}

const SlottedButton = forwardRef<ComponentRef<typeof AntButton>, ButtonProps>(function Button(
  { startIcon, endIcon, icon, children, classNames, styles, ...props }, ref,
) {
  const { theme, getPrefixCls } = useContext(ConfigProvider.ConfigContext);
  const prefix = (typeof theme?.cssVar === "object" && theme.cssVar.prefix) || getPrefixCls();
  const hasStart = startIcon != null && typeof startIcon !== "boolean";
  const hasEnd = endIcon != null && typeof endIcon !== "boolean";
  const both = hasStart && hasEnd;
  const only = !both && !children && children !== 0;
  const parts = formatLabel(children);
  const label = Array.isArray(parts) && !Array.isArray(children) ? <span>{parts}</span> : parts;
  const placement = hasStart ? "start" : hasEnd ? "end" : props.iconPlacement;
  return (
    <AntButton {...props} ref={ref} icon={hasStart ? startIcon : hasEnd ? endIcon : icon} iconPlacement={placement}
      classNames={info => {
        const custom = typeof classNames === "function" ? classNames(info) : classNames;
        const { color, variant, size, shape, disabled } = info.props;
        const scale = buttonScale(size);
        const key = [color, variant, scale, shape, only ? "only" : "label", disabled ? "disabled" : "enabled"].join("-");
        return { ...custom, root: ["bencher-btn-" + key, custom?.root].filter(Boolean).join(" ") };
      }}
      styles={info => {
        const custom = typeof styles === "function" ? styles(info) : styles;
        const { size, shape, block } = info.props;
        const scale = buttonScale(size);
        const baseline = buttonSizes[scale];
        const tokenKey = scale === "small" ? "onlyIconSizeSM" : scale === "large" ? "onlyIconSizeLG" : "onlyIconSize";
        const cssSuffix = scale === "small" ? "-sm" : scale === "large" ? "-lg" : "";
        const tokenVar = "--" + prefix + "-button-only-icon-size" + cssSuffix;
        const configured = theme?.components?.Button?.[tokenKey] ?? baseline.only;
        const onlySize = typeof configured === "number" ? configured + "px" : configured;
        const controlHeight = `var(--${prefix}-control-height${cssSuffix}, ${baseline.height}px)`;
        const root = {
          // Keep the standalone component in sync even outside a DS ConfigProvider.
          ...(info.props.color === "primary" && theme?.components?.Button?.primaryShadow == null && {
            [`--${prefix}-button-primary-shadow`]: "var(--ws-shadow-button-primary, none)",
          }),
          "--bencher-cjk-weight": scale === "large" ? "var(--bencher-Button-fontWeightLGChinese)" : "inherit",
          "--bencher-cjk-line-height": scale === "large" ? "var(--bencher-lineHeight-Large)" : "var(--bencher-lineHeight-Base)",
          "--bencher-label-icon": baseline.label + "px",
          "--bencher-icon-size": only ? "var(" + tokenVar + ")" : "var(--bencher-label-icon)",
          ...(only && {
            [tokenVar]: onlySize,
            ...(shape === "round" && !block && { width: `var(--bencher-state-width, ${controlHeight})` }),
          }),
          ...custom?.root,
        } as CSSProperties;
        // AntD wraps the label and trailing slot together when both icons are present.
        // Give that wrapper the same gap as the outer button, including theme overrides.
        return {
          ...custom,
          root,
          icon: { fontSize: "var(--bencher-icon-size)", ...custom?.icon },
          ...(both && {
            content: { display: "inline-flex", alignItems: "center", columnGap: "inherit", ...custom?.content },
          }),
        };
      }}
    >
      {both ? <>{label}<span style={endSlotStyle}>{endIcon}</span></> : label}
    </AntButton>
  );
});

export const Button = Object.assign(SlottedButton, { Group: AntButton.Group });
