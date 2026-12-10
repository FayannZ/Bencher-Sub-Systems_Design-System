import { forwardRef, type ComponentRef, type CSSProperties, type ReactNode } from "react";
import { Button as AntButton, ConfigProvider, type ButtonProps as AntButtonProps } from "antd";

export interface ButtonProps extends AntButtonProps {
  startIcon?: ReactNode;
  endIcon?: ReactNode;
}

const iconOnlySizes = { small: 14, middle: 16, medium: 16, large: 18 };

const SlottedButton = forwardRef<ComponentRef<typeof AntButton>, ButtonProps>(function Button(
  { startIcon, endIcon, children, style, ...props }, ref,
) {
  const { componentSize } = ConfigProvider.useConfig();
  const size = props.size ?? componentSize;
  const iconOnly = children == null || children === false || children === "";
  const iconSize = iconOnly ? iconOnlySizes[size ?? "medium"] : 16;
  const buttonStyle = { "--bencher-icon-size": iconSize + "px", ...style } as CSSProperties;
  const hasStart = startIcon != null && typeof startIcon !== "boolean";
  const hasEnd = endIcon != null && typeof endIcon !== "boolean";
  if (!hasStart && !hasEnd) {
    return <AntButton {...props} ref={ref} style={buttonStyle}>{children}</AntButton>;
  }
  if (hasStart && hasEnd) {
    return (
      <AntButton {...props} ref={ref} style={buttonStyle} icon={startIcon} iconPlacement="start">
        {children}
        <span style={{ display: "inline-flex", alignItems: "center" }}>{endIcon}</span>
      </AntButton>
    );
  }
  return (
    <AntButton {...props} ref={ref} style={buttonStyle} icon={hasStart ? startIcon : endIcon} iconPlacement={hasStart ? "start" : "end"}>
      {children}
    </AntButton>
  );
});

export const Button = Object.assign(SlottedButton, { Group: AntButton.Group });
