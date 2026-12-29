import { forwardRef, useState, type ComponentPropsWithoutRef, type ReactElement, type ReactNode } from "react";
import { Modal } from "antd";
import { guidePaths, signPaths } from "./guide-paths.js";

type ButtonProps = ComponentPropsWithoutRef<"button">;
export type GuideIconName = keyof typeof guidePaths;

export function GuideArtwork() {
  return (
    <svg aria-hidden="true" width="72" height="72" viewBox="4 3 72 72" className="bn-guide-art">
      {signPaths.map(([d, fill]) => (
        <path key={d} d={d} fill={fill} fillRule="evenodd" />
      ))}
    </svg>
  );
}

export const GuideLauncher = forwardRef<HTMLButtonElement, ButtonProps>(function GuideLauncher(
  { className = "", children, ...props },
  ref,
) {
  return (
    <button
      type="button"
      aria-label="专家必读"
      aria-haspopup="dialog"
      {...props}
      ref={ref}
      className={("bencher-ws-doc " + className).trim()}
    >
      {children ?? <GuideArtwork />}
    </button>
  );
});

export function GuideIcon({ name }: { name: GuideIconName }) {
  const { paths, viewBox } = guidePaths[name];
  return (
    <svg width="24" height="24" aria-hidden="true" viewBox={viewBox}>
      {paths.map(([d, fill]) => (
        <path key={d} d={d} fill={fill} fillRule="evenodd" />
      ))}
    </svg>
  );
}

export interface GuideDocument {
  title: string;
  description: string;
  href: string;
  icon: GuideIconName | ReactElement;
}

export function GuideDocumentRow({ title, description, icon, href }: GuideDocument) {
  const glyph = typeof icon === "string" ? <GuideIcon name={icon} /> : icon;
  return (
    <a className="bn-guide-row" href={href} target="_blank" rel="noopener noreferrer">
      <span className="bn-guide-icon">{glyph}</span>
      <span className="bn-guide-copy">
        <strong>{title}</strong>
        <span>{description}</span>
      </span>
      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none">
        <path
          d="M3.5 12.5l9-9m-8.5 0h8.5V12"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </a>
  );
}

export interface GuideFeedbackProps {
  groupName: string;
  qrSrc?: string;
  channel?: string;
  scope?: ReactNode;
  hours?: string;
}

export function GuideQRCode({ qrSrc, groupName }: Pick<GuideFeedbackProps, "qrSrc" | "groupName">) {
  return qrSrc ? (
    <img className="bn-guide-qr" width="135" height="135" alt={groupName + "反馈群二维码"} src={qrSrc} />
  ) : (
    <span className="bn-guide-pending">运营尚未发布反馈群二维码。</span>
  );
}

export function GuideFeedback({
  groupName,
  qrSrc,
  channel = "使用微信或企业微信扫码加入",
  scope,
  hours,
}: GuideFeedbackProps) {
  return (
    <aside className="bn-guide-feedback">
      <h3>扫码加入反馈群</h3>
      <div>{groupName}</div>
      <GuideQRCode groupName={groupName} qrSrc={qrSrc} />
      {qrSrc && <strong>{channel}</strong>}
      {(scope || hours) && (
        <div className="bn-guide-support">
          {scope}
          {hours && (
            <div className="bn-guide-hours">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" aria-hidden="true">
                <circle cx="8" cy="8" r="6.25" />
                <path d="M8 4v4l3 1.5" />
              </svg>
              运营在线<span>{hours}</span>
            </div>
          )}
        </div>
      )}
    </aside>
  );
}

export interface GuideContentProps {
  roleLabel?: string;
  documents: readonly GuideDocument[];
  feedback: GuideFeedbackProps;
  intro?: ReactNode;
}

export function GuideContent({ documents, feedback, roleLabel, intro }: GuideContentProps) {
  const available = documents.filter((d) => /^https?:\/\//i.test(d.href.trim()) || /^[/#]/.test(d.href.trim()));
  return (
    <div className="bn-guide">
      <header className="bn-guide-heading">
        <h2>专家必读{roleLabel && <span>{roleLabel}</span>}</h2>
        <div>{intro ?? "开始工作前，请先阅读下方指南和规范。如有疑问，可扫码加入反馈群。"}</div>
      </header>
      <div className="bn-guide-main">
        <section>
          <div className="bn-guide-summary">
            <h3>标准与规范</h3>
            <span>{available.length} 份文档</span>
          </div>
          {available.length ? available.map((d) => <GuideDocumentRow key={d.href} {...d} />) : <p>暂无可用文档</p>}
        </section>
        <GuideFeedback {...feedback} />
      </div>
    </div>
  );
}

export interface GuideModalProps extends GuideContentProps {
  open: boolean;
  onClose: () => void;
}
export function GuideModal({ open, onClose, ...content }: GuideModalProps) {
  return (
    <Modal
      open={open}
      centered
      width={1000}
      className="bn-guide-dialog"
      aria-label="专家必读"
      footer={null}
      onCancel={onClose}
      keyboard
    >
      <GuideContent {...content} />
    </Modal>
  );
}

export function WorkspaceGuide(props: GuideContentProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <GuideLauncher onClick={() => setOpen(true)} aria-expanded={open} />
      <GuideModal {...props} open={open} onClose={() => setOpen(false)} />
    </>
  );
}
