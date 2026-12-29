"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef, useEffect, useRef } from "react";
import { PixelBar } from "./Brand.js";
import { dataRuns } from "./Typography.js";
const cell = 4;
const lineHeight = 40;
const scale = 3;
const sample = cell * scale;
const alpha = [0, .078, .145, .215, .31].map(value => +(value * .73).toFixed(3));
// The mask contains rows 1–7 of one line, at 3x resolution. Leave two cells
// before the text, then shift the sampled glyphs one cell right and down.
export function shadowRows(mask, first, last) {
    const rows = [];
    for (let y = 0; y < 7; y++) {
        const row = [0, 0, 0];
        for (let x = 0; x < mask.width; x += sample) {
            let sum = 0;
            for (let dy = 0; dy < sample; dy++) {
                const start = ((y * sample + dy) * mask.width + x) * 4 + 3;
                for (let dx = 0; dx < sample; dx++)
                    sum += mask.data[start + dx * 4];
            }
            const coverage = sum / (255 * sample * sample);
            row.push(coverage > .74 ? 4 : coverage > .41 ? 3 : coverage > .2 ? 2 : coverage > .094 ? 1 : 0);
        }
        if (last)
            row.push([3, 1, 0, 0, 0, 2, 1][y]);
        rows.push(row);
    }
    if (first) {
        rows[0].splice(0, 3, 0, 1, 2);
        rows[4].splice(0, 3, 2, 0, 1);
        rows[5].splice(0, 3, 4, 3, 2);
        rows[6].splice(0, 3, 0, 2, 1);
    }
    return rows;
}
// Read browser line breaks, including those inside a CJK run. Keep each
// contiguous text fragment together so that the canvas preserves kerning.
function measureLines(text) {
    const doc = text.ownerDocument;
    const bounds = text.getBoundingClientRect();
    const walker = doc.createTreeWalker(text, NodeFilter.SHOW_TEXT);
    const range = doc.createRange();
    const lines = [];
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const style = getComputedStyle(node.parentElement);
        const font = [style.fontWeight, style.fontSize, style.fontFamily].join(" ");
        let offset = 0;
        let run;
        let previous = -1;
        for (const char of node.textContent) {
            range.setStart(node, offset);
            offset += char.length;
            range.setEnd(node, offset);
            const box = range.getBoundingClientRect();
            if (!box.width)
                continue;
            const index = Math.floor((box.top + box.height / 2 - bounds.top) / lineHeight);
            const line = lines[index] ??= { width: 0, runs: [] };
            if (previous !== index || !run) {
                run = { font, text: "", x: box.left - bounds.left };
                line.runs.push(run);
                previous = index;
            }
            run.text += char;
            line.width = Math.max(line.width, box.right - bounds.left);
        }
    }
    return lines;
}
function paintShadow(text, canvas) {
    const lines = measureLines(text);
    const pixels = canvas.getContext("2d");
    const scratch = text.ownerDocument.createElement("canvas");
    const mask = scratch.getContext("2d", { willReadFrequently: true });
    if (!pixels || !mask)
        return;
    canvas.width = text.offsetWidth + 4 * cell;
    canvas.height = lines.length * lineHeight;
    pixels.fillStyle = getComputedStyle(text).getPropertyValue("--bencher-identity-blue").trim() || "#1769FF";
    scratch.height = lineHeight * scale;
    lines.forEach(({ runs, width }, index) => {
        // Whole cells only. Even proportional text cannot push the tail more
        // than 8px into the gap before the adjacent action.
        const columns = Math.floor(width / cell);
        if (!columns)
            return;
        scratch.width = columns * sample;
        mask.scale(scale, scale);
        for (const run of runs) {
            mask.font = run.font;
            mask.fillText(run.text, run.x, 30.2);
        }
        const image = mask.getImageData(0, sample, scratch.width, 7 * sample);
        const rows = shadowRows(image, index === 0, index === lines.length - 1);
        rows.forEach((row, y) => row.forEach((level, x) => {
            if (!level)
                return;
            pixels.globalAlpha = alpha[level];
            pixels.fillRect(x * cell, index * lineHeight + (y + 2) * cell, cell, cell);
        }));
    });
}
/** A single semantic heading. The decorative canvas never contains the readable copy. */
export const PixelPageTitle = forwardRef(function PixelPageTitle({ children, id, lang, className }, ref) {
    const copy = useRef(null);
    const shadow = useRef(null);
    useEffect(() => {
        const text = copy.current;
        const canvas = shadow.current;
        const fonts = text.ownerDocument.fonts;
        const redraw = () => paintShadow(text, canvas);
        const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(redraw);
        observer?.observe(text);
        if (!observer)
            window.addEventListener("resize", redraw);
        fonts?.addEventListener("loadingdone", redraw);
        redraw();
        return () => {
            observer?.disconnect();
            if (!observer)
                window.removeEventListener("resize", redraw);
            fonts?.removeEventListener("loadingdone", redraw);
        };
    }, [children, lang, className]);
    return _jsxs("h1", { id: id, ref: ref, lang: lang, className: ["bencher-pixel-page-title", "bencher-heading-h1-latin", className].filter(Boolean).join(" "), children: [_jsx(PixelBar, {}), _jsx("canvas", { "aria-hidden": "true", ref: shadow, width: 0, height: 0 }), _jsx("span", { ref: copy, children: dataRuns(children) })] });
});
