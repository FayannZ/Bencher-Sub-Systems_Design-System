import { createRef } from "react";
import { PixelBar, PixelPageTitle, type PixelBarProps, type PixelPageTitleProps } from "@bencher/design-system";
import { PlusIcon, HeartDuotoneIcon, HeartSolidIcon, type NamedIconProps } from "@bencher/design-system/icons";
import { ContentEmptyImage, contentEmptyImageSize, type ContentEmptyImageSize } from "@bencher/design-system";
import { ConfigProvider, Empty, EmptyImage, ClosedJobImage, closedJobImageSizes, emptyImages, Form, Input, Modal,
  DatePicker, Icon, type ThemeConfig, type ClosedJobImageSize, type EmptyImageType } from "@bencher/design-system";
import { Button, Col, DataTable, PageLayout, Row, type DataTableColumns } from "@bencher/design-system";
import { bencherTheme, bencherDarkTheme, bencherSpacing, type BencherSpacing } from "@bencher/design-system/theme";
import "@bencher/design-system/styles.css";

const page: PixelPageTitleProps = { children: "我的题目" };
export const heading = <PixelPageTitle ref={createRef<HTMLHeadingElement>()} {...page} />;
// @ts-expect-error Actions belong outside of the title.
export const interactiveTitle = <PixelPageTitle><Button>Action</Button></PixelPageTitle>;

const marker: PixelBarProps = { className: "title-marker" };
export const pageTitle = <h1><PixelBar {...marker} ref={createRef<HTMLImageElement>()} />我的题目</h1>;
// @ts-expect-error The title marker has a fixed size.
export const resizedMarker = <PixelBar width={16} />;
// @ts-expect-error The title marker is decorative.
export const namedMarker = <PixelBar alt="Bencher" />;
// @ts-expect-error Page actions must be separate controls.
export const clickableMarker = <PixelBar onClick={() => {}} />;

const plusProps: NamedIconProps = { label: "Add", size: 14 };
export const named = <Button startIcon={<PlusIcon ref={createRef<HTMLSpanElement>()} {...plusProps} />}
  endIcon={<HeartDuotoneIcon onClick={() => {}} />}>Add</Button>;
export const solid = <HeartSolidIcon />;
// @ts-expect-error A named icon fixes the asset.
export const invalid = <PlusIcon name="outlined/delete" />;

type Task = { id: number; title: string };
const rows: Task[] = [{ id: 1, title: "任务" }];
const columns: DataTableColumns<Task> = [
  { title: "任务", render: (_, task) => task.title.toUpperCase() },
];
const themes: ThemeConfig[] = [bencherTheme, bencherDarkTheme];
const spacing: BencherSpacing = bencherSpacing;

export const screen = (
  <ConfigProvider theme={themes[0]}>
    <PageLayout header="任务管理" sidebar="项目" siderProps={{ width: 224 }}>
      <Row gutter={["var(--ws-grid-gutter)", spacing.region.cards]}>
        <Col xs={24} md={12} lg={16}>
          <DataTable<Task> columns={columns} dataSource={rows} rowKey={task => task.id} />
        </Col>
        <Col xs={24} md={12} lg={8}>
          <Button type="primary" size="small" ref={createRef<HTMLButtonElement>()}>新建</Button>
        </Col>
      </Row>
    </PageLayout>
  </ConfigProvider>
);

// The public component must continue to infer row types without an explicit generic.
export const inferred = <DataTable dataSource={rows} rowKey={task => {
  // @ts-expect-error A missing field must not be accepted as an untyped row.
  return task.missing;
}} />;

export const form = (
  <Modal title="发布" open>
    <Form<{ password: string }>>
      <Form.Item name="password"><Input.Password /></Form.Item>
      <DatePicker.RangePicker />
      <Button htmlType="submit" startIcon={<Icon name="outlined/plus" />} endIcon={<Icon name="outlined/right" />}>发布</Button>
    </Form>
  </Modal>
);

export const iconFormats = [
  <Icon name="lucide/outlined/delete" />, <Icon name="lucide/solid/heart" />,
  <Icon name="duotone/heart" />, <Icon name="role/action.delete" />,
  <Icon name="outlined/delete" ref={createRef<HTMLSpanElement>()} onClick={() => {}} />,
  // @ts-expect-error Only names from the actual catalog are accepted.
  <Icon name="lucide/duotone/nonexistent-bencher-symbol" />,
];

export const noContent = (size?: ContentEmptyImageSize) =>
  <Empty image={<ContentEmptyImage size={size} available={{ width: 201, height: 150 }} />} description="暂无项目" />;
export const fitContent = contentEmptyImageSize("page", { width: 134, height: 100 }, 767);
// @ts-expect-error The content illustration has no compact size.
export const badContent = <ContentEmptyImage size="compact" />;

export const jobClosed = <Empty image={<EmptyImage type="closed-job" />} description="职位已关闭" />;
export const closedIllustration = (size?: ClosedJobImageSize) => <EmptyImage type="closed-job" size={size} />;
export const standalone = <ClosedJobImage size="page" alt="职位已关闭" />;
export const panelWidth: number = closedJobImageSizes.panel.width;
export const dynamicImage = (type: EmptyImageType) => <EmptyImage type={type} />;
// @ts-expect-error The size family belongs only to the closed-job artwork.
export const unrelatedSize = <EmptyImage type="simple" size="compact" />;
// @ts-expect-error Size names come from the Figma component set.
export const unknownSize = <ClosedJobImage size="large" />;
export const emptyList = <Empty image={emptyImages.simple} />;
// @ts-expect-error Only published Empty Image variants are valid.
export const unknownImage = <EmptyImage type="unknown" />;
