// ** External Imports
import { User } from "@lucide/vue";
import { flushPromises, mount } from "@vue/test-utils";
import { afterEach, expect, test } from "vitest";
import { h } from "vue";

// ** Local Imports
import { ToggleGroup } from "@/Components/ToggleGroup";
import { ToggleItem } from "@/Components/ToggleItem";

afterEach(async () => {
  while (mountedWrappers.length > 0) {
    mountedWrappers.pop()?.unmount();
  }

  await flushPromises();
});

const mountedWrappers: Array<ReturnType<typeof mount<typeof ToggleGroup>>> = [];

function mountToggleGroup(
  options: Parameters<typeof mount<typeof ToggleGroup>>[1] = {},
) {
  const wrapper = mount(ToggleGroup, {
    ...options,
    props: {
      "aria-label": "Options",
      ...(options.props ?? {}),
    },
  });

  mountedWrappers.push(wrapper);

  return wrapper;
}

test("it should render a radio button with aria attributes", () => {
  const wrapper = mountToggleGroup({
    props: { modelValue: "a" },
    slots: {
      default: () => [
        h(ToggleItem, { value: "a" }, { default: () => "Alpha" }),
      ],
    },
  });

  const toggle = wrapper.find('[role="radio"]');

  expect(toggle.attributes("tabindex")).toBe("0");
  expect(toggle.attributes("aria-checked")).toBe("true");
  expect(toggle.attributes("aria-pressed")).toBeUndefined();
});

test("it should set only aria-pressed when multiple is set", () => {
  const wrapper = mountToggleGroup({
    props: { multiple: true, modelValue: ["a"] },
    slots: {
      default: () => [
        h(ToggleItem, { value: "a" }, { default: () => "Alpha" }),
        h(ToggleItem, { value: "b" }, { default: () => "Beta" }),
      ],
    },
  });

  const [alpha, beta] = wrapper.findAll('[role="button"]');

  expect(beta.attributes("aria-pressed")).toBe("false");
  expect(alpha.attributes("aria-pressed")).toBe("true");
  expect(beta.attributes("aria-checked")).toBeUndefined();
  expect(alpha.attributes("aria-checked")).toBeUndefined();
});

test("it should render a leading icon when startIcon is set", () => {
  const wrapper = mountToggleGroup({
    props: { modelValue: "a" },
    slots: {
      default: () => [
        h(ToggleItem, {
          value: "a",
          startIcon: User,
          "aria-label": "User",
        }),
      ],
    },
  });

  expect(wrapper.find("svg").exists()).toBe(true);
  expect(wrapper.find('[role="radio"]').classes().join(" ")).toContain("gap-");
});

test("it should fit content by default and stretch when full", () => {
  const fitted = mountToggleGroup({
    props: { modelValue: "a" },
    slots: {
      default: () => [
        h(ToggleItem, { value: "a" }, { default: () => "Alpha" }),
        h(ToggleItem, { value: "b" }, { default: () => "Beta" }),
      ],
    },
  });

  expect(fitted.find('[role="radiogroup"]').classes()).toContain("w-fit");
  expect(fitted.find('[role="radiogroup"]').classes()).not.toContain("w-full");

  const full = mountToggleGroup({
    props: { full: true, modelValue: "a" },
    slots: {
      default: () => [
        h(ToggleItem, { value: "a" }, { default: () => "Alpha" }),
        h(ToggleItem, { value: "b" }, { default: () => "Beta" }),
      ],
    },
  });

  expect(full.find('[role="radiogroup"]').classes()).toContain("w-full");
  expect(full.find('[role="radio"]').classes()).toContain("flex-1");
});
