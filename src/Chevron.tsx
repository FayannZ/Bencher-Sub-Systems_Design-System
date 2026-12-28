import { forwardRef, type ComponentPropsWithoutRef } from "react";
import { bencherIconSizes } from "./generated/icon-sizes.js";

export type ChevronTextStyle = keyof typeof bencherIconSizes.chevron;
export type ChevronDirection = "down" | "right" | "up";
export interface ChevronProps extends Omit<ComponentPropsWithoutRef<"svg">, "direction" | "children"> {
  textStyle?: ChevronTextStyle;
  direction?: ChevronDirection;
  label?: string;
}

const paths = {
  down: "M6 9L12 15L18 9",
  right: "M9 18L15 12L9 6",
  up: "M18 15L12 9L6 15",
};

// The 2px stroke remains constant across the twelve Figma sizes.
export const Chevron = forwardRef<SVGSVGElement, ChevronProps>(function Chevron(
  { textStyle = "H0", direction = "down", label, ...props }, ref,
) {
  const size = "var(--ws-icon-chevron-" + textStyle.toLowerCase() + ", " + bencherIconSizes.chevron[textStyle] + "px)";
  const named = label || props["aria-label"] || props["aria-labelledby"];
  return (
    <svg ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none"
      aria-hidden={named ? undefined : true} role={named ? "img" : undefined}
      aria-label={label} focusable="false" {...props}>
      <path d={paths[direction]} stroke="currentColor" strokeWidth="2" strokeLinecap="round"
        strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
});
