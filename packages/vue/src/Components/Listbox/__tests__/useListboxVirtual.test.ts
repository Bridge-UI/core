// ** External Imports
import { mount } from "@vue/test-utils";
import { afterEach, expect, test, vi } from "vitest";
import { defineComponent, h, KeepAlive, nextTick, reactive } from "vue";

// ** Core Imports
import { createListboxVirtual } from "@bridge-ui/core/Domain";

// ** Local Imports
import { useListboxVirtual } from "@/Components/Listbox/composables/useListboxVirtual";

vi.mock("@bridge-ui/core/Domain", async (importOriginal) => {
  return {
    ...(await importOriginal<object>()),
    createListboxVirtual: vi.fn(() => {
      return { sync: vi.fn(), destroy: vi.fn(), getItems: vi.fn(() => []) };
    }),
  };
});

afterEach(() => {
  vi.clearAllMocks();
});

/**
 * Mounts the composable inside `KeepAlive`, with `shown` to take it out of the
 * page.
 */
function setup() {
  const options = reactive({
    rows: [],
    listboxId: "list",
    highlightedIndex: -1,
  });

  const List = defineComponent(() => {
    const { items } = useListboxVirtual(options);

    return () => h("ul", items.value.length);
  });

  const wrapper = mount(
    defineComponent({
      props: { shown: { type: Boolean, default: true } },
      setup: (props) => {
        return () => {
          return h(KeepAlive, null, {
            default: () => (props.shown ? h(List) : null),
          });
        };
      },
    }),
  );

  const { calls, results } = vi.mocked(createListboxVirtual).mock;

  return {
    wrapper,
    options,
    coreOptions: calls[0]![0],
    virtual: vi.mocked(results[0]!.value),
  };
}

test("it should give the id of the list to the virtual rows", () => {
  const { wrapper, coreOptions } = setup();

  expect(coreOptions.listboxId).toBe("list");

  wrapper.unmount();
});

test("it should keep the same virtual rows when the highlight changes", async () => {
  const { options, virtual, wrapper } = setup();

  options.highlightedIndex = 3;
  await nextTick();

  expect(createListboxVirtual).toHaveBeenCalledTimes(1);
  expect(virtual.getItems).toHaveBeenLastCalledWith({
    rows: [],
    highlightedIndex: 3,
  });

  wrapper.unmount();
});

test("it should render again when the virtual rows change", async () => {
  const { virtual, wrapper, coreOptions } = setup();

  virtual.getItems.mockClear();
  coreOptions.onChange(false);
  await nextTick();

  expect(virtual.getItems).toHaveBeenCalledTimes(1);

  wrapper.unmount();
});

test("it should only read the page while KeepAlive shows it", async () => {
  const { virtual, wrapper, coreOptions } = setup();

  await wrapper.setProps({ shown: false });

  expect(virtual.destroy).toHaveBeenCalledTimes(1);

  virtual.sync.mockClear();
  coreOptions.onChange(false);
  await nextTick();

  expect(virtual.sync).not.toHaveBeenCalled();

  await wrapper.setProps({ shown: true });

  expect(virtual.sync).toHaveBeenCalled();

  wrapper.unmount();
});

test("it should stop observing the page when it unmounts", () => {
  const { virtual, wrapper } = setup();

  expect(virtual.destroy).not.toHaveBeenCalled();

  wrapper.unmount();

  expect(virtual.destroy).toHaveBeenCalled();
});
