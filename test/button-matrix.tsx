import { useState } from "react";
import { createRoot } from "react-dom/client";
import { ConfigProvider, Button, Icon, type ButtonProps } from "@bencher/design-system";
import { bencherTheme, bencherDarkTheme } from "@bencher/design-system/theme";
import "@bencher/design-system/styles.css";
const dark = location.hash.includes("dark");
document.documentElement.dataset.bencherTheme = dark ? "dark" : "light";
document.body.style.cssText = "margin:0;background:" + (dark ? "#141414" : "white");
type Sample = Pick<ButtonProps, "size" | "shape" | "color" | "variant" | "disabled"> & {
  key: string;
  slot: string;
  label: string;
  state: string;
};
const Glyph = () => <Icon name="outlined/plus" />;
const Row = ({ data }: { data: Sample }) => {
  const { key, slot, label, state, ...p } = data;
  const [busy, start] = useState(false);
  return (
    <div style={{ height: 52, display: "flex", gap: 8, alignItems: "center" }}>
      <span tabIndex={-1} />
      <Button
        {...p}
        data-k={key}
        data-phase={state}
        aria-label={label || "Add"}
        loading={busy}
        onClick={(e) => (e.currentTarget.dataset.hit = String(1 + Number(e.currentTarget.dataset.hit || 0)))}
        icon={slot === "only" || slot === "icon" ? <Glyph /> : undefined}
        startIcon={slot === "left" || slot === "both" ? <Glyph /> : undefined}
        endIcon={slot === "right" || slot === "both" ? <Glyph /> : undefined}
      >
        {label || null}
      </Button>
      <i style={{ width: 2, height: 2 }} onClick={() => start(!busy)} />
    </div>
  );
};
function App() {
  const rows = (window as Window & { samples?: Sample[] }).samples ?? [];
  return (
    <ConfigProvider
      prefixCls={location.hash.includes("custom") ? "wt" : "ant"}
      theme={dark ? bencherDarkTheme : bencherTheme}
    >
      <main style={{ display: "grid", gridTemplateColumns: "repeat(7, 220px)", padding: 10 }}>
        {rows.map((data) => (
          <Row key={data.key} data={data} />
        ))}
      </main>
    </ConfigProvider>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
