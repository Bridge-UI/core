// ** External Imports
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";

// ** Local Imports
import { useDataTableSelection } from "@/Components/DataTable/hooks/useDataTableSelection";
import { useDataTableValue } from "@/Components/DataTable/hooks/useDataTableValue";

afterEach(() => {
  cleanup();
});

function renderSelection(
  options: Partial<Parameters<typeof useDataTableSelection>[0]> & {
    onSelectionChange?: (ids: string[]) => void;
  } = {},
) {
  return renderHook(() => {
    const selection = useDataTableValue<string[]>(
      undefined,
      options.onSelectionChange,
      [],
    );

    return useDataTableSelection({
      rowCount: 2,
      multiple: true,
      serverPaged: false,
      pageIds: ["1", "2"],
      resultIds: ["1", "2"],
      ...options,
      selection,
    });
  });
}

test("it should select and unselect a row", () => {
  const onSelectionChange = vi.fn();
  const { result } = renderSelection({ onSelectionChange });

  act(() => {
    result.current.onToggleRow("1", true);
  });

  expect(result.current.selectedCount).toBe(1);
  expect(result.current.isRowSelected("1")).toBe(true);
  expect(onSelectionChange).toHaveBeenLastCalledWith(["1"]);
});

test("it should select every server result and exclude unchecked rows", () => {
  const onResultsSelectionChange = vi.fn();
  const { result } = renderSelection({
    totalCount: 40,
    serverPaged: true,
    onResultsSelectionChange,
  });

  act(() => {
    result.current.onTogglePage(true);
  });

  expect(result.current.selectAllOffer).toBe("offer");

  act(() => {
    result.current.onSelectAllResults();
  });

  expect(result.current.selectedCount).toBe(40);
  expect(result.current.selectAllOffer).toBe("selected");
  expect(result.current.resultsSelection).toEqual({ excluded: [] });

  act(() => {
    result.current.onToggleRow("2", false);
  });

  expect(result.current.selectedCount).toBe(39);
  expect(result.current.isRowSelected("2")).toBe(false);
  expect(result.current.selectAllState.indeterminate).toBe(true);
  expect(onResultsSelectionChange).toHaveBeenLastCalledWith({
    excluded: ["2"],
  });
});

test("it should reset every selected result to null", () => {
  const { result } = renderSelection({
    totalCount: 40,
    serverPaged: true,
    resultsSelection: undefined,
    onResultsSelectionChange: vi.fn(),
  });

  act(() => {
    result.current.onTogglePage(true);
    result.current.onSelectAllResults();
  });
  act(() => {
    result.current.resetResultsSelection();
  });

  expect(result.current.selectedCount).toBe(0);
  expect(result.current.resultsSelection).toBeNull();
});
