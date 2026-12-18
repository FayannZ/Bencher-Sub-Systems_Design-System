import { type CardProps as NativeProps } from "antd";
export type CardScale = "small" | "medium" | "large";
export interface CardSpace {
    /** Reserved space in CSS pixels, before content is laid out. */
    width?: number;
    height?: number;
    inner?: boolean;
    dense?: boolean;
}
export declare function cardSize({ width, height, inner, dense }: CardSpace): CardScale;
export declare function cardGroupSize(cards: readonly [CardSpace, ...CardSpace[]]): CardScale;
export type CardProps = Omit<NativeProps, "size"> & {
    size?: NativeProps["size"] | "large";
    /** Remove the body inset while keeping the header and actions intact. */
    noPadding?: boolean;
};
export declare const Card: import("react").ForwardRefExoticComponent<Omit<NativeProps, "size"> & {
    size?: NativeProps["size"] | "large";
    /** Remove the body inset while keeping the header and actions intact. */
    noPadding?: boolean;
} & import("react").RefAttributes<HTMLDivElement>> & {
    Grid: import("react").FC<import("antd/es/card/CardGrid.js").CardGridProps>;
    Meta: import("react").FC<import("antd").CardMetaProps>;
};
