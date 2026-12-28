import { theme } from "antd";
import { light, dark } from "./generated/theme-values.js";
export { bencherEffects } from "./generated/effects.js";
export { bencherIconSizes } from "./generated/icon-sizes.js";
export { bencherSpacing } from "./generated/spacing.js";
export const bencherTheme = light;
export const bencherDarkTheme = {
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
