// ** External Imports
import { expect, test, vi } from "vitest";
import { ref, watch } from "vue";

// ** Core Imports
import type { DataTableResultsSelection } from "@bridge-ui/core/Domain";

// ** Local Imports
import {
  useDataTableSelection,
  type UseDataTableSelectionOptions,
} from "@/Components/DataTable/composables/useDataTableSelection";

function createSelection(
  overrides: Partial<UseDataTableSelectionOptions> = {},
) {
  const selection = ref<string[] | undefined>(undefined);
  const resultsSelection = ref<undefined | DataTableResultsSelection>(
    undefined,
  );

  const state = useDataTableSelection({
    selection,
    rowCount: 2,
    multiple: true,
    resultsSelection,
    serverPaged: false,
    pageIds: ["1", "2"],
    totalCount: undefined,
    resultsEnabled: false,
    resultIds: ["1", "2"],
    selectionMode: undefined,
    ...overrides,
  });

  return { state, selection, resultsSelection };
}

test("it should select and unselect a row", () => {
  const { state, selection } = createSelection();

  state.onToggleRow("1", true);

  expect(selection.value).toEqual(["1"]);
  expect(state.isRowSelected("1")).toBe(true);
  expect(state.selectedCount.value).toBe(1);
});

test("it should select every server result and exclude unchecked rows", () => {
  const onResults = vi.fn();
  const { state, resultsSelection } = createSelection({
    totalCount: 40,
    serverPaged: true,
    resultsEnabled: true,
  });

  watch(resultsSelection, onResults, { flush: "sync" });

  state.onTogglePage(true);

  expect(state.selectAllOffer.value).toBe("offer");

  state.onSelectAllResults();

  expect(state.selectedCount.value).toBe(40);
  expect(state.selectAllOffer.value).toBe("selected");
  expect(resultsSelection.value).toEqual({ excluded: [] });

  state.onToggleRow("2", false);

  expect(state.isRowSelected("2")).toBe(false);
  expect(state.selectedCount.value).toBe(39);
  expect(onResults).toHaveBeenLastCalledWith(
    { excluded: ["2"] },
    { excluded: [] },
    expect.any(Function),
  );
  expect(state.selectAllState.value.indeterminate).toBe(true);
});

test("it should reset every selected result to null", () => {
  const { state, resultsSelection } = createSelection({
    totalCount: 40,
    serverPaged: true,
    resultsEnabled: true,
  });

  state.onTogglePage(true);
  state.onSelectAllResults();
  state.resetResultsSelection();

  expect(resultsSelection.value).toBeNull();
  expect(state.selectedCount.value).toBe(0);
});
