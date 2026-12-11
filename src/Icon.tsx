import { forwardRef, type ComponentPropsWithoutRef } from "react";
import { icons } from "./generated/icons.js";

export type IconName = keyof typeof icons;
export interface IconProps extends ComponentPropsWithoutRef<"span"> {
  name: IconName;
  size?: number | string;
  label?: string;
}

export const Icon = forwardRef<HTMLSpanElement, IconProps>(function Icon(
  { name, size = "var(--bencher-icon-size, var(--bencher-slot-icon-size, 20px))", label, style, ...props }, ref,
) {
  const accessible = Boolean(label || props["aria-label"] || props["aria-labelledby"]);
  const image = `url("${icons[name]}") center / contain no-repeat`;
  const paint = name.startsWith("two-tone/") ? { background: image }
    : { backgroundColor: "currentColor", mask: image, WebkitMask: image };
  return <span ref={ref} data-bencher-icon="" role={accessible ? "img" : undefined} aria-label={label} aria-hidden={accessible ? undefined : true}
    {...props} style={{ display: "inline-block", flex: "none", width: size, height: size, ...paint, ...style }} />;
});
