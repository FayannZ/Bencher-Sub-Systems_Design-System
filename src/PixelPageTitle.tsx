"use client";

import { forwardRef, useLayoutEffect, useRef, type ComponentPropsWithoutRef } from "react";
import { PixelBar } from "./Brand.js";
import { dataRuns } from "./Typography.js";

// The Figma grid is 80fr / 20fr. Its container follows the longest rendered
// line, which may be shorter than the available width after a line break.
function measureTitle(text: HTMLElement) {
  const range = text.ownerDocument.createRange();
  range.selectNodeContents(text);
  const width = range.getBoundingClientRect().width;
  const box = text.getBoundingClientRect().width;
  const ratio = box ? Math.min(1, width / box) : 1;
  text.parentElement!.style.setProperty("--bencher-title-measure", ratio * 100 + "%");
}

export interface PixelPageTitleProps extends Pick<ComponentPropsWithoutRef<"h1">, "className" | "id" | "lang"> {
  children: string;
}

/** One semantic heading and one decorative underline below the final line. */
export const PixelPageTitle = forwardRef<HTMLHeadingElement, PixelPageTitleProps>(function PixelPageTitle(
  { children, id, lang, className }, ref,
) {
  const copy = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const text = copy.current!;
    const measure = () => measureTitle(text);
    measure();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    observer?.observe(text);
    if (!observer) window.addEventListener("resize", measure);
    text.ownerDocument.fonts?.addEventListener("loadingdone", measure);
    return () => {
      observer?.disconnect();
      if (!observer) window.removeEventListener("resize", measure);
      text.ownerDocument.fonts?.removeEventListener("loadingdone", measure);
    };
  }, [children, lang, className]);

  return <h1 id={id} ref={ref} lang={lang}
    className={["bencher-pixel-page-title", "bencher-heading-h1-latin", className].filter(Boolean).join(" ")}>
    <span ref={copy}>{dataRuns(children)}</span>
    <PixelBar />
  </h1>;
});
