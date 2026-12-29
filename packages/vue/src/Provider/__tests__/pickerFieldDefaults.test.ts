// ** External Imports
import { flushPromises, mount } from "@vue/test-utils";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { h, type Component } from "vue";

// ** Core Imports
import type { BridgeUIComponentsConfig } from "@bridge-ui/core/Config";
import { resetLayerStackForTests } from "@bridge-ui/core/Layer";

// ** Local Imports
import { ColorField } from "@/Components/ColorField";
import { DateField } from "@/Components/DateField";
import { DateRangeField } from "@/Components/DateRangeField";
import { DateTimeField } from "@/Components/DateTimeField";
import { DateTimeRangeField } from "@/Components/DateTimeRangeField";
import { TimeField } from "@/Components/TimeField";
import { TimeRangeField } from "@/Components/TimeRangeField";
import BridgeUIProvider from "@/Provider/BridgeUIProvider.vue";

// The pickers mark the current day, which can change between two renders.
beforeEach(() => {
  vi.useFakeTimers({ now: day, toFake: ["Date"] });
});

afterEach(() => {
  vi.useRealTimers();
});

type Case = {
  component: Component;
  name: keyof BridgeUIComponentsConfig;
  value: unknown;
  values: Record<string, unknown>;
};

const calendar = {
  hideYears: true,
  hideMonths: true,
  hideWeekdays: true,
  hideOutsideDays: true,
};

const clock = { ampm: true, interval: 15, showSeconds: true };

const day = new Date(2026, 0, 15, 10, 30);
const dayRange = [day, new Date(2026, 1, 20, 16, 45)];

const cases: Case[] = [
  {
    value: day,
    name: "DateField",
    component: DateField,
    values: {
      ...calendar,
      editable: true,
      startOfWeek: 1,
      granularity: "month",
    },
  },
  {
    value: dayRange,
    name: "DateRangeField",
    component: DateRangeField,
    values: {
      ...calendar,
      editable: true,
      startOfWeek: 1,
      orientation: "vertical",
    },
  },
  {
    value: day,
    name: "DateTimeField",
    component: DateTimeField,
    values: { ...calendar, ...clock, editable: true, startOfWeek: 1 },
  },
  {
    value: dayRange,
    name: "DateTimeRangeField",
    component: DateTimeRangeField,
    values: {
      ...calendar,
      ...clock,
      editable: true,
      startOfWeek: 1,
      orientation: "vertical",
    },
  },
  {
    value: day,
    name: "TimeField",
    component: TimeField,
    values: { ...clock, editable: true },
  },
  {
    value: dayRange,
    name: "TimeRangeField",
    component: TimeRangeField,
    values: { ...clock, editable: true },
  },
  {
    value: "#ff0000",
    name: "ColorField",
    component: ColorField,
    values: { alpha: true, format: "rgb", editable: true, showSwatch: false },
  },
];

const rows = cases.flatMap(({ values, ...item }) => {
  return Object.entries(values).map(([prop, value]) => {
    return { ...item, prop, setting: value };
  });
});

/**
 * Drops the generated ids, which change on every render.
 */
function readBody() {
  return document.body.innerHTML.replace(
    / (id|for|name|aria-[a-z]+)="[^"]*(_r_|v-)[^"]*"/g,
    "",
  );
}

async function render(
  { name, value, component }: Omit<Case, "values">,
  defaultProps: Record<string, unknown>,
  ownProps: Record<string, unknown>,
  components: BridgeUIComponentsConfig = {},
) {
  const wrapper = mount(BridgeUIProvider, {
    attachTo: document.body,
    props: { components: { ...components, [name]: { defaultProps } } },
    slots: {
      default: () => {
        return h(component, {
          overlay: "menu",
          modelValue: value,
          ...ownProps,
        });
      },
    },
  });

  await wrapper.get("input").trigger("focus");
  await flushPromises();

  const html = readBody();

  wrapper.unmount();
  await flushPromises();
  resetLayerStackForTests();
  document.body.innerHTML = "";

  return html;
}

test.each(rows)(
  "it should apply $prop from the defaultProps of $name in the provider",
  async ({ prop, setting, ...item }) => {
    const initial = await render(item, {}, {});
    const fromProp = await render(item, {}, { [prop]: setting });
    const fromProvider = await render(item, { [prop]: setting }, {});

    expect(fromProvider).toBe(fromProp);
    expect(fromProvider).not.toBe(initial);
  },
);

test("it should let the prop of the field win over the provider", async () => {
  const item = { value: day, component: DateField, name: "DateField" as const };

  const initial = await render(item, {}, {});
  const overridden = await render(
    item,
    { hideWeekdays: true },
    { hideWeekdays: false },
  );

  expect(overridden).toBe(initial);
});

test("it should let the default of the field win over the one of the picker", async () => {
  const item = { value: day, component: DateField, name: "DateField" as const };

  const initial = await render(item, {}, {});
  const resolved = await render(
    item,
    { hideWeekdays: false },
    {},
    { DatePicker: { defaultProps: { hideWeekdays: true } } },
  );

  expect(resolved).toBe(initial);
});

const clockDefaults = { ampm: true, showSeconds: true };

test.each([
  {
    value: day,
    picker: "DatePicker",
    component: DateField,
    name: "DateField" as const,
    defaultProps: { range: true },
  },
  {
    value: day,
    picker: "DatePicker",
    component: DateField,
    name: "DateField" as const,
    defaultProps: { multiple: true },
  },
  {
    value: day,
    component: DateTimeField,
    picker: "DateTimePicker",
    defaultProps: clockDefaults,
    name: "DateTimeField" as const,
  },
  {
    value: dayRange,
    defaultProps: clockDefaults,
    picker: "DateTimeRangePicker",
    component: DateTimeRangeField,
    name: "DateTimeRangeField" as const,
  },
  {
    value: day,
    picker: "TimePicker",
    component: TimeField,
    name: "TimeField" as const,
    defaultProps: clockDefaults,
  },
  {
    value: dayRange,
    picker: "TimeRangePicker",
    component: TimeRangeField,
    defaultProps: clockDefaults,
    name: "TimeRangeField" as const,
  },
])(
  "it should keep the panel of $name in step with its input when $picker defaults to $defaultProps",
  async ({ picker, defaultProps, ...item }) => {
    const initial = await render(item, {}, {});
    const resolved = await render(item, {}, {}, { [picker]: { defaultProps } });

    expect(resolved).toBe(initial);
  },
);
