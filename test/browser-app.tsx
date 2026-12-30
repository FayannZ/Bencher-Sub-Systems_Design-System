import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { PixelPageTitle, getDomainIconName, Chevron, bencherIconSizes, LoadingImage, ContentEmptyImage, type ChevronTextStyle, Navbar, useWorkspaceNavbar, WorkspaceLayout, WorkspaceCourse, WorkspaceCourseCover, WorkspaceDocumentButton,
  FilterRow, GlyphInspector, MarketingText, NumericText, Alert, Button, Card, Checkbox, Col, ConfigProvider, DataTable, DatePicker, Empty, EmptyImage, Form, Icon, Input, Menu,
  Modal, PageLayout, Pagination, Popconfirm, Row, Segmented, Select, Space, Switch, Tabs, Tag, Typography, message, type ButtonProps, type IconProps } from "@bencher/design-system";
import { cardSize, cardGroupSize, type CardProps, bencherEffects, bencherSpacing, ClosedJobImage, closedJobImageSizes,
  type ClosedJobImageSize, type ShadowLevel, type BlurLevel } from "@bencher/design-system";
import { bencherTheme, bencherDarkTheme } from "@bencher/design-system/theme";
import "@bencher/design-system/styles.css";

declare global {
  interface Window {
    chineseButtons: Array<Pick<ButtonProps, "color" | "variant" | "size"> & { id: string; text: string }>;
    plainButtons: Window["variants"];
    variants: Array<Pick<ButtonProps, "color" | "variant" | "shape" | "size" | "disabled"> &
      { id: string; only: boolean; state: string; text?: string }>;
  }
}

const icon = (props: Omit<IconProps, "name"> = {}) => <Icon name="outlined/plus" {...props} />;
function IconSlots() {
  const [step, setStep] = useState(0);
  const start = step === 1 || step === 3 ? <Icon name="role/action.add" /> : undefined;
  const end = step >= 2 ? <Icon name={step === 4 ? "lucide/duotone/heart" : "role/action.close"} /> : undefined;
  return <Button id="slot-cycle" size="small" startIcon={start} endIcon={end} onClick={() => setStep((step + 1) % 5)}>
    Apply
  </Button>;
}

function NativeIcons() {
  const [value, setValue] = useState("test");
  const [open, setOpen] = useState(true);
  const [size, setSize] = useState<ClosedJobImageSize>("card");
  return <section id="native-icons">
    <Input allowClear value={value} onChange={e => setValue(e.target.value)} />
    <select id="art-size" value={size} onChange={e => setSize(e.target.value as ClosedJobImageSize)}>
      {Object.keys(closedJobImageSizes).map(key => <option key={key}>{key}</option>)}
    </select>
    <Empty image={size === "card" ? <EmptyImage type="closed-job" /> : <ClosedJobImage size={size} />}
      description="职位已关闭" />
    {(["success", "info", "warning", "error"] as const).map(type =>
      <Alert key={type} type={type} title={type} description="Detail" showIcon />)}
    <DatePicker /><Select options={[{ value: "1" }]} />
    <Button onClick={() => setOpen(true)}>Restore</Button>
    {open && <Alert type="success" title="Saved" showIcon
      action={<Button size="small" endIcon={<Icon name="role/action.close" />} onClick={() => setOpen(false)}>UNDO</Button>} />}
  </section>;
}

function SegmentedIcons() {
  return <section id="segmented-icons">
    {(["small", "middle", "large"] as const).map(size =>
      <Segmented key={size} size={size} aria-label={size} options={[
        { value: "table", icon: <Icon name="outlined/table" />, label: "表格" },
        { value: "cards", icon: <Icon name="outlined/appstore" />, label: "卡片" },
      ]} />)}
    <ConfigProvider prefixCls="wt">
      <Segmented block style={{ width: 180 }} options={[
        { value: "long", icon: icon({ id: "segment-long", size: 16 }), label: "A long label that must truncate" },
        { value: "icon", icon: <Icon id="segment-only" name="outlined/table" label="Table" /> },
      ]} />
    </ConfigProvider>
  </section>;
}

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
    <Alert className="alert-with-action" title="Alert" showIcon icon={icon()} action={<Button size="small">UNDO</Button>} />
    <Alert banner title="Banner" /><Alert banner title="Banner" description="Description" />
    <Modal open title="Modal" getContainer={false} mask={false}
      afterOpenChange={open => { document.documentElement.dataset.modalReady = String(open); }}><span>Content</span></Modal>
    <Popconfirm open title="Confirm" getPopupContainer={node => node.parentElement!}><button>Open</button></Popconfirm>
    <ConfigProvider prefixCls="wt" componentSize="small" theme={{ components: { Button: { onlyIconSizeSM: 19 } } }}>
      <Button id="override" icon={icon()} />
    </ConfigProvider>
    <Tag icon={icon()}>Tag</Tag><Checkbox>Checkbox</Checkbox><Switch />
    <Pagination total={100} /><Card size="small" title="Header">Content</Card><Empty />
    <DataTable pagination={false} columns={[{ title: "Name", dataIndex: "name" }]} dataSource={[{ key: 1, name: "Row" }]} />
    <Typography.Title>Title</Typography.Title>
    <Typography.Title level={2}>章节标题 Section</Typography.Title>
    <Typography.Title level={3}>金融 Finance</Typography.Title>
    <Typography.Title level={4}>卡片标题 Card</Typography.Title>
    <MarketingText level="H1" id="pixel-title">BENCHER AI</MarketingText>
    <PageLayout sidebar="Side" header="Header"><Row><Col span={12}>Cell</Col></Row></PageLayout>
    <IconSlots /><NativeIcons /><SegmentedIcons />
    <div id="standalone">{icon()}</div><Input prefix={icon({ size: 23, id: "explicit" })} />
    <Space.Compact size="small"><Button id="compact" icon={icon()} /></Space.Compact>
    {(["small", "middle", "large"] as const).map(size => <div key={size} id={"tabs-" + size}>
      <Tabs size={size} type="card" items={[{ key: "1", label: "Tab", icon: icon() }]} /></div>)}
  </main>;
}
function Effects({ mode }: { mode: "light" | "dark" }) {
  const { shadow, blur } = bencherEffects[mode];
  return <section id="effects">
    {(Object.keys(shadow) as ShadowLevel[]).map(level => <div key={"shadow-" + level}>
      <div style={{ boxShadow: shadow[level] }} />
      <div style={{ boxShadow: `var(--ws-shadow-${level})` }} />
    </div>)}
    {(Object.keys(blur) as BlurLevel[]).map(level => <div key={"blur-" + level}>
      <div style={blur[level]} />
      <div style={{ backdropFilter: `var(--ws-blur-${level})`, backgroundColor: `var(--ws-blur-${level}-fill)` }} />
    </div>)}
  </section>;
}
function GridExample() {
  return <section id="spacing-grid" style={{ paddingInline: "var(--ws-grid-page-margin)" }}>
    <Row gutter={["var(--ws-grid-gutter)", bencherSpacing.region.cards]}>
      <Col xs={24} md={12} lg={16}><div data-panel>Primary</div></Col>
      <Col xs={24} md={12} lg={8}><div data-panel>Secondary</div></Col>
    </Row>
  </section>;
}
function PrimaryExamples() {
  return <section id="brand-primary">
    <span className="brand-identity" style={{ color: "var(--bencher-identity-blue)" }} />
    <span className="brand-base" style={{ color: "var(--bencher-colorPrimaryBase)" }} />
    <span className="workspace-primary" style={{ color: "var(--ws-color-primary)" }} />
    <Button type="primary">Continue</Button>
    <Typography.Link href="#docs">Docs</Typography.Link>
    <Input aria-label="Focus border" />
    <Tabs items={[{ key: "selected", label: "Selected" }]} />
    <Menu selectedKeys={["first"]} items={[{ key: "first", label: "First" }]} />
    <Switch defaultChecked />
    <Checkbox defaultChecked>Selected</Checkbox>
    <Pagination total={20} defaultCurrent={1} />
  </section>;
}

function CardExamples() {
  const [clicked, setClicked] = useState(false);
  const sample: CardProps = { size: cardSize({ width: 640, height: 360 }), title: "界面 Design" };
  return <section id="card-examples">
    <Card {...sample} id="card-lg" hoverable onClick={() => setClicked(true)}>
      <span id="bilingual">复核说明 Review</span>
      <Card.Meta title={clicked ? "Clicked" : "Ready"} />
    </Card>
    <Card id="card-md" size={cardGroupSize([{ width: 400 }, { width: 800, height: 500 }])} title="Header"
      extra="Link" actions={[<a key="open">Open</a>]}>Body</Card>
    <Card id="card-sm" type="inner" title="Inner" noPadding variant="borderless">Body</Card>
    <Card><Card.Grid>Grid</Card.Grid></Card>
  </section>;
}

// This fixture models resolved destinations. A different URL may represent the same page.
const destinations = {
  claim: ["work", "领题中心"], tasks: ["tasks", "我的题目"],
  review: ["review", "题目列表"], verify: ["verify", "题目列表"],
  home: ["home", "专家工作台"], upload: ["upload", "上传题目"], mine: ["mine", "我的题目"],
} as const;
function NavigationFixture() {
  const [hash, navigate] = useState(location.hash);
  useEffect(() => {
    const update = () => navigate(location.hash);
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);
  const [path, query] = hash.slice(1).split("?");
  const [menu, id] = path.split("/");
  const [menuKey, label] = destinations[menu as keyof typeof destinations] ?? destinations.tasks;
  const { selectedKey, ...control } = useWorkspaceNavbar(menu === "select" ? { level: "hidden" }
    : id ? { level: "secondary", menuKey, pageId: menuKey + ":" + id } : { level: "primary", menuKey });
  if (!selectedKey) return <div>选择工作台</div>;
  return <WorkspaceLayout {...control} navigation={{ selectedKey, items: [{key: menuKey, label}],
    brand: <a href="#personal" aria-label="返回个人工作台">AI</a>,
    account: <button aria-label="账号菜单">张</button> }}>
    <output>{hash}</output>
    <input aria-label="批注" />
    {query === "drawer" && <aside>详情</aside>}
  </WorkspaceLayout>;
}

function StandaloneNavbar() {
  const [collapsed, setCollapsed] = useState(true);
  return <div style={{ height: 420 }}>
    <Navbar items={[{ key: "tasks", label: "我的题目" }]} collapsed={collapsed} onCollapsedChange={setCollapsed} />
  </div>;
}

function ConfirmExample() {
  const [modal, holder] = Modal.useModal();
  useEffect(() => {
    const dialog = modal.confirm({ title: "Dialog title", content: "Content" });
    return () => dialog.destroy();
  }, [modal]);
  return holder;
}

function App() {
  if (location.search === "?standalone-navbar") {
    document.body.style.margin = "0";
    return <StandaloneNavbar />;
  }
  if (location.search === "?navbar") {
    document.body.style.margin = "0";
    return <NavigationFixture />;
  }
  const dark = location.hash === "#dark";
  document.documentElement.dataset.bencherTheme = dark ? "dark" : "light";
  if (location.search === "?titles") {
    const examples = ["我的题目", "领题中心", "项目必修", "复核工作台", "项目", "项目成员权限管理"];
    return <div id="titles" style={{ background: dark ? "#181818" : "#fafbfc", padding: 16, width: 450 }}>
      {examples.map(title => <PixelPageTitle key={title}>{title}</PixelPageTitle>)}
      <div style={{ width: 112 }}><PixelPageTitle>项目成员权限管理</PixelPageTitle></div>
      <div style={{ width: 420 }}><PixelPageTitle>把你的工作，变成模型做不出的题</PixelPageTitle></div>
    </div>;
  }
  if (location.search === "?domains") {
    const keys = ["finance", "legal", "healthcare", "manufacturing", "constructionRealEstate", "retail", "logistics",
      "media", "it", "education", "publicAdmin", "businessService", "game", "growth", "unknown"];
    return <>{keys.map(key => <Icon key={key} name={getDomainIconName(key)} label={key} />)}</>;
  }
  if (location.search === "?visibility") {
    return <>
      <Button type="primary" id="standalone">Button</Button>
      <ConfigProvider prefixCls={dark ? "wt" : "ant"} theme={dark ? bencherDarkTheme : bencherTheme}>
        <div id="responsive" style={{ width: 560 }}>
          <Tabs items={["待审阅", "处理中", "已完成", "已关闭"].map((title, i) => ({
            key: String(i), label: <span className="review">{title} <NumericText>{18 - i}</NumericText></span>,
          }))} />
        </div>
      </ConfigProvider>
    </>;
  }
  if (location.search === "?buttons") {
    return <ConfigProvider prefixCls={dark ? "wt" : "ant"} theme={dark ? bencherDarkTheme : bencherTheme}>
      <Button size="large" id="previous-page" startIcon={icon()}>上一页</Button>
      <Button size="large" id="mixed-button" endIcon={icon()}>查看 12 条结果，CSV</Button>
      <ConfigProvider componentSize="large">
        <Button id="wrapped-button"><><span>保存，继续</span> / Next</></Button>
      </ConfigProvider>
      <div style={{ width: 300 }}>
        <Button size="large" id="short-button">提交</Button>
        <Button size="large" block id="block-button">提交</Button>
        <Button size="large" style={{ paddingInline: 20 }} id="custom-padding">继续出题</Button>
      </div>
      <div>{window.chineseButtons.map(({ id, size, color, variant, text }) =>
        <Button key={id} data-cn={id} size={size} color={color} variant={variant}>{text}</Button>)}</div>
    </ConfigProvider>;
  }
  if (location.search === "?alerts") {
    return <ConfigProvider prefixCls={dark ? "wt" : "ant"} theme={dark ? bencherDarkTheme : bencherTheme}>
      <div style={{ width: 360 }}>
        {[false, true].map(detailed => (["success", "warning", "error", "info"] as const).map(type =>
          (["outlined", "filled", "banner"] as const).map(kind =>
            <Alert key={type + kind + detailed} showIcon type={type} banner={kind === "banner"}
              variant={kind === "filled" ? "filled" : "outlined"} title="Alert component for feedback."
              description={detailed ? "When you need a persistent static container which is closable by user actions." : undefined}
              action={<Button size="small" type="text">UNDO</Button>} />)))}
      </div>
    </ConfigProvider>;
  }
  if (location.search === "?confirm") {
    return <ConfigProvider prefixCls="wt" theme={dark ? bencherDarkTheme : bencherTheme}>
      <ConfirmExample />
    </ConfigProvider>;
  }
  if (location.search === "?sizing") {
    document.body.style.margin = "0";
    return <>
      <div id="chevrons" style={{ width: 232, height: 696, display: "grid", gridTemplateColumns: "repeat(3,64px)",
        gridAutoRows: 56, placeContent: "center", placeItems: "center", color: dark ? "#fff" : "#172538" }}>
        {(Object.keys(bencherIconSizes.chevron) as ChevronTextStyle[]).map(textStyle =>
          (["down","right","up"] as const).map(direction =>
            <Chevron key={textStyle + direction} textStyle={textStyle} direction={direction} />))}
      </div>
      <LoadingImage /><LoadingImage size="panel" /><LoadingImage size="card" />
      <ConfigProvider theme={dark ? bencherDarkTheme : bencherTheme}>
        <div id="content-empty">
          <Empty image={<ContentEmptyImage />} description="暂无项目" />
          <Empty image={<ContentEmptyImage size="panel" />} description="未找到符合条件的项目" />
          <Empty image={<ContentEmptyImage size="card" />} description="暂无项目" />
          <Empty image={<ContentEmptyImage available={{ width: 268, height: 149 }} />} description="暂无项目" />
          <Empty image={<ContentEmptyImage available={{ width: 133, height: 200 }} />} description="暂无项目" />
        </div>
      </ConfigProvider>
    </>;
  }
  if (location.search === "?workspace") {
    document.body.style.margin = "0";
    return <ConfigProvider theme={dark ? bencherDarkTheme : bencherTheme}>
      <WorkspaceLayout documentButton={<WorkspaceDocumentButton />} navigation={{
        items: [{ key: "course", label: "项目必修" }, { key: "work", label: "领题中心" }],
        defaultSelectedKey: "course",
        account: <button aria-label="账号菜单">张</button>,
        accountDetails: <><strong>张走查</strong><Tag>出题专家</Tag></>,
      }}>
        <WorkspaceCourse heading={<div>项目必修</div>} outline="认识任务" references="参考文档">
          <FilterRow>
            <Input.Search /><Select /><Input /><input hidden /><Input />
          </FilterRow>
          <WorkspaceCourseCover chapter="第 1 章" heading="认识任务" points={["真实", "高价值", "有难度"]} />
          <DataTable pagination={false} dataSource={[{ key: 1, value: "Bencher" }]}
            columns={[{ title: "标题", dataIndex: "value" }]} />
        </WorkspaceCourse>
      </WorkspaceLayout>
    </ConfigProvider>;
  }
  return <ConfigProvider theme={dark ? bencherDarkTheme : bencherTheme}><Examples />
    <Effects mode={dark ? "dark" : "light"} />
    <GridExample />
    <PrimaryExamples />
    <CardExamples />
    <section id="type-samples">
      <Button size="large" id="lang-large">复核 AI 24</Button>
      <NumericText>已用 98.6% · 12px · H1</NumericText>
      {(["Square", "Grid", "Circle", "Triangle", "Line"] as const).map(face => <div key={face}>
        <MarketingText face={face} level="H0" data-face={face}>BENCHER AI</MarketingText>
        <GlyphInspector face={face} view="Solid" />
        <GlyphInspector face={face} view="Anchors" />
      </div>)}
    </section>
    {window.variants.map(({ id, color, variant, shape, size, disabled, only, state }) =>
      <Button key={id} data-id={id} data-state={state} color={color} variant={variant} size={size}
        shape={shape} disabled={disabled} startIcon={icon(only ? {size: "var(--ant-button-only-icon-size" +
          (size === "small" ? "-sm" : size === "large" ? "-lg" : "") + ")"} : {})}
        endIcon={only ? undefined : icon()}>{only ? null : "Button"}</Button>)}
    <div>{window.plainButtons.map(({ id, color, variant, shape, size, disabled, state, text }) =>
      <Button key={id} data-plain={id} data-state={state} color={color} variant={variant} size={size}
        shape={shape} disabled={disabled}>{text}</Button>)}</div>
  </ConfigProvider>;
}
createRoot(document.getElementById("root")!).render(<App />);
