import { forwardRef, type ComponentPropsWithoutRef, type ForwardRefExoticComponent, type RefAttributes } from "react";

export interface NamedIconProps extends Omit<ComponentPropsWithoutRef<"span">, "name"> {
  size?: number | string;
  label?: string;
}
export type NamedIcon = ForwardRefExoticComponent<NamedIconProps & RefAttributes<HTMLSpanElement>>;

// Both static imports and the string-based API render exactly the same span and source SVG.
export function createIcon(asset: string, url: string): NamedIcon {
  return forwardRef<HTMLSpanElement, NamedIconProps>(function BencherIcon(
    { size = "var(--bencher-icon-size, var(--bencher-slot-icon-size, 20px))", label, style, ...props }, ref,
  ) {
    const accessible = Boolean(label || props["aria-label"] || props["aria-labelledby"]);
    const mask = `url("${url}") center / contain no-repeat`;
    return <span ref={ref} data-bencher-icon="" data-bencher-glyph={asset} role={accessible ? "img" : undefined}
      aria-label={label} aria-hidden={accessible ? undefined : true} {...props}
      style={{ display: "inline-block", flex: "none", width: size, height: size, backgroundColor: "currentColor", mask, WebkitMask: mask, ...style }} />;
  });
}
