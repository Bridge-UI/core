// ** External Imports
import { mount } from "@vue/test-utils";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { h, type Component, type VNode } from "vue";

// ** Core Imports
import type { BridgeUIComponentsConfig } from "@bridge-ui/core/Config";

// ** Local Imports
import { Accordion } from "@/Components/Accordion";
import { AccordionItem } from "@/Components/AccordionItem";
import { Breadcrumb } from "@/Components/Breadcrumb";
import { BreadcrumbItem } from "@/Components/BreadcrumbItem";
import { ButtonGroup } from "@/Components/ButtonGroup";
import { Calendar } from "@/Components/Calendar";
import { ColorPicker } from "@/Components/ColorPicker";
import { DataTable } from "@/Components/DataTable";
import { DatePicker } from "@/Components/DatePicker";
import { DateRangePicker } from "@/Components/DateRangePicker";
import { DateTimePicker } from "@/Components/DateTimePicker";
import { DateTimeRangePicker } from "@/Components/DateTimeRangePicker";
import { FileUpload } from "@/Components/FileUpload";
import { Pagination } from "@/Components/Pagination";
import { Select } from "@/Components/Select";
import { Sidebar, SidebarProvider } from "@/Components/Sidebar";
import { Slider } from "@/Components/Slider";
import { Spinner } from "@/Components/Spinner";
import { Step } from "@/Components/Step";
import { Stepper } from "@/Components/Stepper";
import { Table, TableBody, TableCell, TableRow } from "@/Components/Table";
import { TabPanel } from "@/Components/TabPanel";
import { Tabs } from "@/Components/Tabs";
import { Textarea } from "@/Components/Textarea";
import { TextField } from "@/Components/TextField";
import { TimePanel } from "@/Components/TimePanel";
import { TimePicker } from "@/Components/TimePicker";
import { TimeRangePicker } from "@/Components/TimeRangePicker";
import { ToggleGroup } from "@/Components/ToggleGroup";
import { ToggleItem } from "@/Components/ToggleItem";
import BridgeUIProvider from "@/Provider/BridgeUIProvider.vue";

// The pickers render the current time, which can change between two renders.
beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"], now: new Date(2026, 0, 15, 10, 30) });
});

afterEach(() => {
  vi.useRealTimers();
});

type Case = {
  component: Component;
  content?: () => VNode;
  name: keyof BridgeUIComponentsConfig;
  parent?: Component;
  parentProps?: Record<string, unknown>;
  props?: Record<string, unknown>;
  values: Record<string, boolean>;
};

const invalidField = {
  error: true,
  label: "Label",
  description: "Description",
  errorMessage: "Error message",
};

const messages = { hideErrorMessage: true, showDescriptionOnError: true };

const calendar = {
  fill: true,
  hideYears: true,
  hideMonths: true,
  hideWeekdays: true,
  hideOutsideDays: true,
};

const time = { ampm: true, fill: true, showSeconds: true };

function tableContent() {
  return h(TableBody, null, {
    default: () => {
      return h(TableRow, null, { default: () => h(TableCell) });
    },
  });
}

const cases: Case[] = [
  {
    name: "Spinner",
    component: Spinner,
    values: { enableTrack: true, disableShrink: true },
  },
  {
    name: "Table",
    component: Table,
    content: tableContent,
    values: { full: false, striped: true, hoverable: true, stickyHeader: true },
  },
  {
    name: "DataTable",
    component: DataTable,
    values: { full: false, striped: true, hoverable: true },
    props: { rows: [{ id: "1" }], columns: [{ id: "id", header: "Id" }] },
  },
  {
    name: "ButtonGroup",
    component: ButtonGroup,
    values: { full: true, separator: false },
  },
  {
    name: "ToggleGroup",
    component: ToggleGroup,
    values: { full: true, multiple: true },
  },
  {
    name: "Pagination",
    component: Pagination,
    props: { page: 3, totalPages: 9 },
    values: { hideNextButton: true, hidePrevButton: true },
  },
  {
    name: "Slider",
    component: Slider,
    values: { ...messages, showStops: true },
    props: { ...invalidField, step: 20, modelValue: 20 },
  },
  {
    name: "Textarea",
    component: Textarea,
    props: invalidField,
    values: { ...messages, autosize: true, showErrorIcon: false },
  },
  {
    name: "TextField",
    props: invalidField,
    component: TextField,
    values: { ...messages, showErrorIcon: false },
  },
  {
    name: "Select",
    component: Select,
    props: invalidField,
    values: { ...messages, showErrorIcon: false },
  },
  { name: "FileUpload", component: FileUpload, values: { multiple: true } },
  { name: "Calendar", values: calendar, component: Calendar },
  {
    name: "DatePicker",
    component: DatePicker,
    values: { ...calendar, error: true },
  },
  {
    name: "DateRangePicker",
    component: DateRangePicker,
    values: { ...calendar, error: true },
  },
  {
    name: "DateTimePicker",
    component: DateTimePicker,
    values: { ...calendar, ...time, error: true },
  },
  {
    name: "DateTimeRangePicker",
    component: DateTimeRangePicker,
    values: { ...calendar, ...time, error: true },
  },
  { values: time, name: "TimePanel", component: TimePanel },
  {
    name: "TimePicker",
    component: TimePicker,
    values: { ...time, error: true },
  },
  {
    name: "TimeRangePicker",
    component: TimeRangePicker,
    values: { ...time, error: true },
  },
  {
    name: "ColorPicker",
    component: ColorPicker,
    values: { fill: true, alpha: true },
  },
  {
    name: "Sidebar",
    content: () => h(Sidebar),
    component: SidebarProvider,
    values: { defaultOpen: false },
  },
  {
    parent: Accordion,
    name: "AccordionItem",
    component: AccordionItem,
    values: { disabled: true },
    props: { value: "a", title: "Title" },
  },
  {
    parent: Breadcrumb,
    props: { href: "/" },
    name: "BreadcrumbItem",
    component: BreadcrumbItem,
    values: { current: true, disabled: true },
  },
  {
    name: "Step",
    component: Step,
    parent: Stepper,
    props: { value: "a", label: "Step" },
    values: { error: true, disabled: true },
  },
  {
    name: "ToggleItem",
    parent: ToggleGroup,
    component: ToggleItem,
    props: { value: "a" },
    values: { disabled: true },
  },
  {
    parent: Tabs,
    name: "TabPanel",
    component: TabPanel,
    props: { value: "a" },
    values: { keepMounted: false },
    parentProps: { modelValue: "b" },
  },
];

const rows = cases.flatMap(({ values, ...item }) => {
  return Object.entries(values).map(([prop, value]) => {
    return { ...item, prop, value };
  });
});

function render(
  {
    name,
    props,
    parent,
    content,
    component,
    parentProps,
  }: Omit<Case, "values">,
  defaultProps: Record<string, unknown>,
  ownProps: Record<string, unknown>,
) {
  const wrapper = mount(BridgeUIProvider, {
    props: { components: { [name]: { defaultProps } } },
    slots: {
      default: () => {
        const child = h(
          component,
          { ...props, ...ownProps },
          { default: content ?? (() => "Content") },
        );

        if (!parent) {
          return child;
        }

        return h(parent, parentProps, { default: () => child });
      },
    },
  });

  const html = wrapper.html();

  wrapper.unmount();

  return html;
}

test.each(rows)(
  "it should apply $prop from the defaultProps of $name in the provider",
  ({ prop, value, ...item }) => {
    const initial = render(item, {}, {});
    const fromProp = render(item, {}, { [prop]: value });
    const fromProvider = render(item, { [prop]: value }, {});
    const overridden = render(item, { [prop]: value }, { [prop]: !value });

    expect(overridden).toBe(initial);
    expect(fromProvider).toBe(fromProp);
    expect(fromProvider).not.toBe(initial);
  },
);
