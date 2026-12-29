import { forwardRef, Suspense } from "react";
import { getIcon } from "#bencher-icons";
import { domainIcons, fallback } from "./generated/domain-icons.js";
import { iconAliases } from "./generated/icon-aliases.js";
import type { Asset } from "./generated/icons.js";
import { defaultIconSize, type NamedIconProps } from "./IconBase.js";

type ShortName<T> = T extends `lucide/${infer Icon}` ? Icon : never;
export type IconName = Asset | ShortName<Asset> | keyof typeof iconAliases;

export interface IconProps extends NamedIconProps {
  name: IconName;
}

export type DomainKey = keyof typeof domainIcons;

export function getDomainIconName(key?: string | null): IconName {
  return key && Object.hasOwn(domainIcons, key) ? domainIcons[key as DomainKey] : fallback;
}

function resolveIcon(name: IconName): Asset {
  if (Object.hasOwn(iconAliases, name)) return iconAliases[name as keyof typeof iconAliases];
  if (name.startsWith("lucide/") || name.startsWith("brand/") || name.startsWith("compat/") || name.startsWith("pixel-duotone/")) return name as Asset;
  return ("lucide/" + name) as Asset;
}

export const Icon = /* @__PURE__ */ forwardRef<HTMLSpanElement, IconProps>(function Icon(
  { name, ...props }, ref,
) {
  const asset = resolveIcon(name);
  const Glyph = getIcon(asset);
  // Reserve both axes while a browser fetches a previously unseen icon group.
  const size = props.size ?? defaultIconSize(asset);
  const placeholder = <span data-bencher-icon="" data-bencher-loading={asset} aria-hidden="true" style={{
    display: "inline-block", flex: "none", width: size, height: size, ...props.style, visibility: "hidden",
  }} />;
  return <Suspense key={asset} fallback={placeholder}><Glyph {...props} ref={ref} /></Suspense>;
});
