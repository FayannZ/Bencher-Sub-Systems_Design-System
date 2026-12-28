import { theme, type ThemeConfig } from "antd";
import { light, dark } from "./generated/theme-values.js";

export { bencherEffects } from "./generated/effects.js";
export { bencherIconSizes } from "./generated/icon-sizes.js";
export { bencherSpacing, type BencherSpacing } from "./generated/spacing.js";
export type { BlurLevel, ShadowLevel } from "./generated/effects.js";

export const bencherTheme: ThemeConfig = light;
export const bencherDarkTheme: ThemeConfig = {
  ...dark,
  algorithm(seed) {
    // Figma already supplies the final dark semantic colors. Preserve them after
    // AntD derives its other dark tokens, including in nested ConfigProviders.
    return {
      ...theme.darkAlgorithm(seed),
      colorPrimary: seed.colorPrimary,
      colorSuccess: seed.colorSuccess,
      colorWarning: seed.colorWarning,
      colorError: seed.colorError,
      colorInfo: seed.colorInfo,
      colorLink: seed.colorLink,
    };
  },
};
