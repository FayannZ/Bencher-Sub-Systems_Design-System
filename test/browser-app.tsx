import React, { useEffect } from "react";
import { createRoot } from "react-dom/client";
import { Alert, Button, Card, Checkbox, Col, ConfigProvider, DataTable, DatePicker, Empty, Form, Icon, Input, Menu,
  Modal, PageLayout, Pagination, Popconfirm, Row, Select, Space, Switch, Tabs, Tag, Typography, message, type ButtonProps, type IconProps } from "@bencher/design-system";
import { bencherTheme, bencherDarkTheme } from "@bencher/design-system/theme";
import "@bencher/design-system/styles.css";

declare global {
  interface Window {
    variants: Array<Pick<ButtonProps, "color" | "variant" | "shape" | "size" | "disabled"> &
      { id: string; only: boolean; state: string }>;
  }
}

const icon = (props: Omit<IconProps, "name"> = {}) => <Icon name="outlined/plus" {...props} />;
function Examples() {
  const [api, holder] = message.useMessage();
  useEffect(() => { api.info({ content: "Message", duration: 0 }); }, [api]);
  return <main id="examples">{holder}
    <Input prefix={icon()} /><Input size="large" prefix={icon()} />
    <Form layout="vertical"><Form.Item label="Label"><Input /></Form.Item></Form>
    <DatePicker size="small" suffixIcon={icon()} /><DatePicker size="large" suffixIcon={icon()} />
    <Select suffixIcon={icon()} options={[{ value: "One" }]} />
    <Menu items={[{ key: "one", icon: icon(), label: "Menu" }]} />
    <Alert title="Alert" showIcon /><Alert title="Alert" description="Description" showIcon />
    <Alert title="Alert" showIcon icon={icon()} action={<Button size="small">UNDO</Button>} />
    <Modal open title="Modal" getContainer={false} mask={false}><span>Content</span></Modal>
    <Popconfirm open title="Confirm" getPopupContainer={node => node.parentElement!}><button>Open</button></Popconfirm>
    <ConfigProvider prefixCls="wt" componentSize="small" theme={{ components: { Button: { onlyIconSizeSM: 19 } } }}>
      <Button id="override" icon={icon()} />
    </ConfigProvider>
    <Tag icon={icon()}>Tag</Tag><Checkbox>Checkbox</Checkbox><Switch />
    <Pagination total={100} /><Card size="small" title="Header">Content</Card><Empty />
    <DataTable pagination={false} columns={[{ title: "Name", dataIndex: "name" }]} dataSource={[{ key: 1, name: "Row" }]} />
    <Typography.Title>Title</Typography.Title>
    <PageLayout sidebar="Side" header="Header"><Row><Col span={12}>Cell</Col></Row></PageLayout>
    <div id="standalone">{icon()}</div><Input prefix={icon({ size: 23, id: "explicit" })} />
    <Space.Compact size="small"><Button id="compact" icon={icon()} /></Space.Compact>
    {(["small", "middle", "large"] as const).map(size => <div key={size} id={"tabs-" + size}>
      <Tabs size={size} type="card" items={[{ key: "1", label: "Tab", icon: icon() }]} /></div>)}
  </main>;
}
function App() {
  const dark = location.hash === "#dark";
  document.documentElement.dataset.bencherTheme = dark ? "dark" : "light";
  return <ConfigProvider theme={dark ? bencherDarkTheme : bencherTheme}><Examples />
    {window.variants.map(({ id, color, variant, shape, size, disabled, only, state }) =>
      <Button key={id} data-id={id} data-state={state} color={color} variant={variant} size={size}
        shape={shape} disabled={disabled} startIcon={icon(only ? {size: "var(--ant-button-only-icon-size" +
          (size === "small" ? "-sm" : size === "large" ? "-lg" : "") + ")"} : {})}
        endIcon={only ? undefined : icon()}>{only ? null : "Button"}</Button>)}
  </ConfigProvider>;
}
createRoot(document.getElementById("root")!).render(<App />);
