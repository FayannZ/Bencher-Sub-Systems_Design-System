import { forwardRef, type ComponentPropsWithoutRef, type ForwardRefExoticComponent, type RefAttributes } from "react";

export interface NamedIconProps extends Omit<ComponentPropsWithoutRef<"span">, "name"> {
  size?: number | string;
  label?: string;
}
export type NamedIcon = ForwardRefExoticComponent<NamedIconProps & RefAttributes<HTMLSpanElement>>;

const isDomain = (asset: string) => asset.startsWith("pixel-duotone/domain/");

export function defaultIconSize(asset: string) {
  return isDomain(asset)
    ? "var(--bencher-icon-size, var(--bencher-slot-icon-size, var(--ws-icon-size-28, 28px)))"
    : "var(--bencher-icon-size, var(--bencher-slot-icon-size, 20px))";
}

// Domain artwork uses two separately themed paths. Decode the trusted generated
// asset once per icon, sharing paths between all renders without injecting markup.
function domainArtwork(url: string) {
  const svg = atob(url.slice(url.indexOf(",") + 1));
  const paths = [...svg.matchAll(/<path fill="(#[A-F0-9]+)" d="([^"]+)"/g)];
  if (paths.length !== 2 || paths[0][1] !== "#1F1F1F" || paths[1][1] !== "#1769FF") {
    throw Error("Invalid pixel duotone asset");
  }
  return <svg width="100%" height="100%" viewBox="0 0 28 28" shapeRendering="crispEdges" aria-hidden="true"
    focusable="false" style={{ display: "block" }}>
    <path d={paths[0][2]} fill="var(--bencher-Icon-domainInk, #1F1F1F)" />
    <path d={paths[1][2]} fill="var(--bencher-colorPrimary, #1769FF)" />
  </svg>;
}

// Both static imports and the string-based API render exactly the same span and source SVG.
export function createIcon(asset: string, url: string): NamedIcon {
  const artwork = isDomain(asset) ? domainArtwork(url) : null;
  return forwardRef<HTMLSpanElement, NamedIconProps>(function BencherIcon(
    { size = defaultIconSize(asset), label, style, ...props }, ref,
  ) {
    const accessible = Boolean(label || props["aria-label"] || props["aria-labelledby"]);
    const mask = `url("${url}") center / contain no-repeat`;
    return <span ref={ref} data-bencher-icon="" data-bencher-glyph={asset} role={accessible ? "img" : undefined}
      aria-label={label} aria-hidden={accessible ? undefined : true} {...props}
      style={{ display: "inline-block", flex: "none", width: size, height: size,
        ...(!artwork && { backgroundColor: "currentColor", mask, WebkitMask: mask }), ...style }}>{artwork}</span>;
  });
}
