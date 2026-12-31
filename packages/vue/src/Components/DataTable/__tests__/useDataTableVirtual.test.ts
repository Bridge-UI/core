// ** External Imports
import { mount } from "@vue/test-utils";
import { afterEach, expect, test, vi } from "vitest";
import { defineComponent, h, KeepAlive, nextTick, reactive } from "vue";

// ** Core Imports
import {
  createDataTableVirtual,
  getDataTableBodyRows,
} from "@bridge-ui/core/Domain";

// ** Local Imports
import { useDataTableVirtual } from "@/Components/DataTable/composables/useDataTableVirtual";

vi.mock("@bridge-ui/core/Domain", async (importOriginal) => {
  return {
    ...(await importOriginal<object>()),
    createDataTableVirtual: vi.fn(() => {
      return { sync: vi.fn(), destroy: vi.fn(), getItems: vi.fn(() => []) };
    }),
  };
});

afterEach(() => {
  vi.clearAllMocks();
});

const area = document.createElement("div");

function createRows(count: number) {
  const views = Array.from({ length: count }, (_, index) => {
    return { id: `${index}`, expanded: false };
  });

  return getDataTableBodyRows(views, false);
}

/**
 * Mounts the composable inside `KeepAlive`, with `shown` to take it out of the
 * page.
 */
function setup() {
  const options = reactive({
    rows: createRows(1),
    getArea: () => area,
  });

  const List = defineComponent(() => {
    const { items } = useDataTableVirtual(options);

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

  const { calls, results } = vi.mocked(createDataTableVirtual).mock;

  return {
    wrapper,
    options,
    coreOptions: calls[0]![0],
    virtual: vi.mocked(results[0]!.value),
  };
}

test("it should give the scroll area to the virtual rows", () => {
  const { wrapper, coreOptions } = setup();

  expect(coreOptions.getArea()).toBe(area);

  wrapper.unmount();
});

test("it should keep the same virtual rows when the rows change", async () => {
  const { options, virtual, wrapper } = setup();
  const rows = createRows(2);

  options.rows = rows;
  await nextTick();

  expect(virtual.getItems).toHaveBeenLastCalledWith(rows);
  expect(createDataTableVirtual).toHaveBeenCalledTimes(1);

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
