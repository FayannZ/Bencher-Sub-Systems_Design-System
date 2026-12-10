import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { Layout, theme } from "antd";

export interface PageLayoutProps extends Omit<ComponentPropsWithoutRef<typeof Layout>, "hasSider"> {
  header?: ReactNode;
  sidebar?: ReactNode;
  footer?: ReactNode;
  headerProps?: ComponentPropsWithoutRef<typeof Layout.Header>;
  siderProps?: ComponentPropsWithoutRef<typeof Layout.Sider>;
}

export const PageLayout = forwardRef<HTMLElement, PageLayoutProps>(function PageLayout(
  { header, sidebar, footer, headerProps, siderProps, children, ...layoutProps }, ref,
) {
  const { token } = theme.useToken();
  return (
    <Layout {...layoutProps} ref={ref}>
      {header != null && (
        <Layout.Header
          {...headerProps}
          style={{ backgroundColor: token.colorBgContainer, color: token.colorText, ...headerProps?.style }}
        >
          {header}
        </Layout.Header>
      )}
      <Layout hasSider={sidebar != null}>
        {sidebar != null && (
          <Layout.Sider theme="light" width="var(--ws-sidebar-width)" {...siderProps}>{sidebar}</Layout.Sider>
        )}
        <Layout.Content>{children}</Layout.Content>
      </Layout>
      {footer != null && <Layout.Footer>{footer}</Layout.Footer>}
    </Layout>
  );
});
