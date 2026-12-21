import { type LazyExoticComponent } from "react";
import type { Asset } from "./generated/icons.js";
import { type NamedIcon } from "./IconBase.js";
export declare function getIcon(asset: Asset): NamedIcon | LazyExoticComponent<NamedIcon>;
