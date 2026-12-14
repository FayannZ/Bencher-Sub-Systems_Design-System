import { forwardRef, type ComponentPropsWithoutRef } from "react";
import { icons } from "./generated/icons.js";
import { iconAliases } from "./generated/icon-aliases.js";

type Asset = keyof typeof icons;
type ShortName<T> = T extends `lucide/${infer Icon}` ? Icon : never;
export type IconName = Asset | ShortName<Asset> | keyof typeof iconAliases;

export interface IconProps extends ComponentPropsWithoutRef<"span"> {
  name: IconName;
  size?: number | string;
  label?: string;
}

function resolveIcon(name: IconName): Asset {
  if (Object.hasOwn(iconAliases, name)) return iconAliases[name as keyof typeof iconAliases];
  if (Object.hasOwn(icons, name)) return name as Asset;
  return ("lucide/" + name) as Asset;
}

export const Icon = forwardRef<HTMLSpanElement, IconProps>(function Icon(
  { name, size = "var(--bencher-icon-size, var(--bencher-slot-icon-size, 20px))", label, style, ...props }, ref,
) {
  const asset = resolveIcon(name);
  const accessible = Boolean(label || props["aria-label"] || props["aria-labelledby"]);
  // The alpha mask preserves Lucide's secondary layer and inherits the control's state color.
  const mask = `url("${icons[asset]}") center / contain no-repeat`;
  return <span ref={ref} data-bencher-icon="" data-bencher-glyph={asset} role={accessible ? "img" : undefined}
    aria-label={label} aria-hidden={accessible ? undefined : true} {...props}
    style={{ display: "inline-block", flex: "none", width: size, height: size, backgroundColor: "currentColor", mask, WebkitMask: mask, ...style }} />;
});
