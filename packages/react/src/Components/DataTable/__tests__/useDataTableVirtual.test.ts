// ** External Imports
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";

// ** Core Imports
import {
  createDataTableVirtual,
  getDataTableBodyRows,
} from "@bridge-ui/core/Domain";

// ** Local Imports
import { useDataTableVirtual } from "@/Components/DataTable/hooks/useDataTableVirtual";

vi.mock("@bridge-ui/core/Domain", async (importOriginal) => {
  return {
    ...(await importOriginal<object>()),
    createDataTableVirtual: vi.fn(() => {
      return { sync: vi.fn(), destroy: vi.fn(), getItems: vi.fn(() => []) };
    }),
  };
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

function createRows(count: number) {
  const views = Array.from({ length: count }, (_, index) => {
    return { id: `${index}`, expanded: false };
  });

  return getDataTableBodyRows(views, false);
}

function setup() {
  const area = document.createElement("div");
  const hook = renderHook(
    ({ rows }) => {
      return useDataTableVirtual({ rows, areaRef: { current: area } });
    },
    { initialProps: { rows: createRows(1) } },
  );

  const { calls, results } = vi.mocked(createDataTableVirtual).mock;

  return {
    ...hook,
    area,
    options: calls[0]![0],
    virtual: vi.mocked(results[0]!.value),
  };
}

test("it should read the scroll area from the ref", () => {
  const { area, options } = setup();

  expect(options.getArea()).toBe(area);
});

test("it should keep the same virtual rows when the rows change", () => {
  const { virtual, rerender } = setup();
  const rows = createRows(2);

  rerender({ rows });

  expect(virtual.sync).toHaveBeenCalledTimes(2);
  expect(virtual.getItems).toHaveBeenLastCalledWith(rows);
  expect(createDataTableVirtual).toHaveBeenCalledTimes(1);
});

test("it should render again when the virtual rows change", () => {
  const { options, virtual } = setup();

  virtual.getItems.mockClear();
  act(() => options.onChange(false));

  expect(virtual.getItems).toHaveBeenCalledTimes(1);
});

test("it should stop observing the table when it unmounts", () => {
  const { unmount, virtual } = setup();

  expect(virtual.destroy).not.toHaveBeenCalled();

  unmount();

  expect(virtual.destroy).toHaveBeenCalledTimes(1);
});
