import { type ReactElement, type ReactNode } from "react";
import { guidePaths } from "./guide-paths.js";
export type GuideIconName = keyof typeof guidePaths;
export declare function GuideArtwork(): import("react").JSX.Element;
export declare const GuideLauncher: import("react").ForwardRefExoticComponent<Omit<import("react").DetailedHTMLProps<import("react").ButtonHTMLAttributes<HTMLButtonElement>, HTMLButtonElement>, "ref"> & import("react").RefAttributes<HTMLButtonElement>>;
export declare function GuideIcon({ name }: {
    name: GuideIconName;
}): import("react").JSX.Element;
export interface GuideDocument {
    title: string;
    description: string;
    href: string;
    icon: GuideIconName | ReactElement;
}
export declare function GuideDocumentRow({ title, description, icon, href }: GuideDocument): import("react").JSX.Element;
export interface GuideFeedbackProps {
    groupName: string;
    qrSrc?: string;
    channel?: string;
    scope?: ReactNode;
    hours?: string;
}
export declare function GuideQRCode({ qrSrc, groupName }: Pick<GuideFeedbackProps, "qrSrc" | "groupName">): import("react").JSX.Element;
export declare function GuideFeedback({ groupName, qrSrc, channel, scope, hours, }: GuideFeedbackProps): import("react").JSX.Element;
export interface GuideContentProps {
    roleLabel?: string;
    documents: readonly GuideDocument[];
    feedback: GuideFeedbackProps;
    intro?: ReactNode;
}
export declare function GuideContent({ documents, feedback, roleLabel, intro }: GuideContentProps): import("react").JSX.Element;
export interface GuideModalProps extends GuideContentProps {
    open: boolean;
    onClose: () => void;
}
export declare function GuideModal({ open, onClose, ...content }: GuideModalProps): import("react").JSX.Element;
export declare function WorkspaceGuide(props: GuideContentProps): import("react").JSX.Element;
