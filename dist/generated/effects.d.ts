export declare const bencherEffects: {
    readonly light: {
        readonly shadow: {
            readonly xsmall: "0px 1px 2px 0px rgba(16, 24, 40, 0.05)";
            readonly small: "0px 1px 2px 0px rgba(16, 24, 40, 0.06), 0px 1px 3px 0px rgba(16, 24, 40, 0.1)";
            readonly medium: "0px 2px 4px -2px rgba(16, 24, 40, 0.06), 0px 4px 8px -2px rgba(16, 24, 40, 0.1)";
            readonly "medium-left": "-4px 0px 12px -5px rgba(16, 24, 40, 0.03), -14px 0px 32px -10px rgba(16, 24, 40, 0.08)";
            readonly large: "0px 4px 6px -2px rgba(16, 24, 40, 0.03), 0px 12px 16px -4px rgba(16, 24, 40, 0.08)";
            readonly xlarge: "0px 8px 8px -4px rgba(16, 24, 40, 0.03), 0px 20px 24px -6px rgba(16, 24, 40, 0.08)";
            readonly xxlarge: "0px 24px 48px -12px rgba(16, 24, 40, 0.18)";
            readonly xxxlarge: "0px 32px 54px -12px rgba(16, 24, 40, 0.14)";
        };
        readonly blur: {
            readonly none: {
                readonly backdropFilter: "none";
                readonly backgroundColor: "transparent";
            };
            readonly small: {
                readonly backdropFilter: "blur(4px)";
                readonly backgroundColor: "rgba(255, 255, 255, 0.2)";
            };
            readonly medium: {
                readonly backdropFilter: "blur(8px)";
                readonly backgroundColor: "rgba(255, 255, 255, 0.2)";
            };
            readonly large: {
                readonly backdropFilter: "blur(12px)";
                readonly backgroundColor: "rgba(255, 255, 255, 0.2)";
            };
            readonly xlarge: {
                readonly backdropFilter: "blur(20px)";
                readonly backgroundColor: "rgba(255, 255, 255, 0.2)";
            };
        };
    };
    readonly dark: {
        readonly shadow: {
            readonly xsmall: "0px 1px 2px 0px rgba(0, 0, 0, 0.05)";
            readonly small: "0px 1px 2px 0px rgba(0, 0, 0, 0.06), 0px 1px 3px 0px rgba(0, 0, 0, 0.1)";
            readonly medium: "0px 2px 4px -2px rgba(0, 0, 0, 0.06), 0px 4px 8px -2px rgba(0, 0, 0, 0.1)";
            readonly "medium-left": "-4px 0px 12px -5px rgba(0, 0, 0, 0.03), -14px 0px 32px -10px rgba(0, 0, 0, 0.08)";
            readonly large: "0px 4px 6px -2px rgba(0, 0, 0, 0.03), 0px 12px 16px -4px rgba(0, 0, 0, 0.08)";
            readonly xlarge: "0px 8px 8px -4px rgba(0, 0, 0, 0.03), 0px 20px 24px -6px rgba(0, 0, 0, 0.08)";
            readonly xxlarge: "0px 24px 48px -12px rgba(0, 0, 0, 0.18)";
            readonly xxxlarge: "0px 32px 54px -12px rgba(0, 0, 0, 0.14)";
        };
        readonly blur: {
            readonly none: {
                readonly backdropFilter: "none";
                readonly backgroundColor: "transparent";
            };
            readonly small: {
                readonly backdropFilter: "blur(4px)";
                readonly backgroundColor: "rgba(52, 64, 84, 0.2)";
            };
            readonly medium: {
                readonly backdropFilter: "blur(8px)";
                readonly backgroundColor: "rgba(52, 64, 84, 0.2)";
            };
            readonly large: {
                readonly backdropFilter: "blur(12px)";
                readonly backgroundColor: "rgba(52, 64, 84, 0.2)";
            };
            readonly xlarge: {
                readonly backdropFilter: "blur(20px)";
                readonly backgroundColor: "rgba(52, 64, 84, 0.2)";
            };
        };
    };
};
export type ShadowLevel = keyof typeof bencherEffects.light.shadow;
export type BlurLevel = keyof typeof bencherEffects.light.blur;
