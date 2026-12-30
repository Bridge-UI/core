// ** External Imports
import { isNil } from "es-toolkit/compat";
import { computed, ref, toValue, type MaybeRefOrGetter } from "vue";

// ** Core Imports
import {
  canPreviewCalendarRange,
  isCalendarPanelDateDisabled,
  resolveCalendarPanelCell,
  resolveDatePickerMode,
  type CalendarPanelOptions,
  type CalendarPanelTile,
} from "@bridge-ui/core/Domain";

// ** Local Imports
import { useDateAdapter } from "@/Adapters/Date";

/**
 * Behavior settings read reactively by {@link useCalendarPanelBase}.
 */
export type CalendarPanelConfig = Omit<
  CalendarPanelOptions,
  "mode" | "adapter" | "granularity" | "previewDate"
> & {
  /**
   * Several dates can be selected.
   */
  multiple?: boolean;

  /**
   * A start and an end are selected.
   */
  range?: boolean;
};

/**
 * Options for {@link useCalendarPanelBase}.
 */
export type UseCalendarPanelBaseOptions = {
  /**
   * Behavior settings (usually built from the merged props).
   */
  config: MaybeRefOrGetter<CalendarPanelConfig>;

  /**
   * Unit of each tile.
   */
  granularity: CalendarPanelOptions["granularity"];

  /**
   * Called when the hovered date of an incomplete range changes.
   */
  onPreviewDateChange?: (date: Date | null) => void;

  /**
   * Controlled hovered date. When nullish, the composable keeps its own.
   */
  previewDate?: MaybeRefOrGetter<Date | null | undefined>;
};

/**
 * Tile state shared by CalendarYear and CalendarMonth: disabled, selected and
 * range preview of each tile, and the guards of a pick.
 */
export function useCalendarPanelBase(options: UseCalendarPanelBaseOptions) {
  const adapter = useDateAdapter();

  const uncontrolledPreview = ref<Date | null>(null);

  const panelOptions = computed((): CalendarPanelOptions => {
    const config = toValue(options.config);

    return {
      ...config,
      adapter: adapter.value,
      granularity: options.granularity,
      mode: resolveDatePickerMode(config),
      previewDate: toValue(options.previewDate) ?? uncontrolledPreview.value,
    };
  });

  const canPreviewRange = computed(() => {
    return canPreviewCalendarRange({
      ...panelOptions.value,
      value: panelOptions.value.selection,
    });
  });

  const setPreview = (date: Date | null) => {
    if (isNil(toValue(options.previewDate))) {
      uncontrolledPreview.value = date;
    }

    options.onPreviewDateChange?.(date);
  };

  const getCell = (tile: CalendarPanelTile) => {
    return resolveCalendarPanelCell(tile, panelOptions.value);
  };

  /**
   * Runs `commit` when `tile` can be picked.
   */
  const select = (tile: CalendarPanelTile, commit: () => void) => {
    if (panelOptions.value.disabled || panelOptions.value.readOnly) {
      return;
    }

    if (isCalendarPanelDateDisabled(tile, panelOptions.value)) {
      return;
    }

    commit();

    if (panelOptions.value.mode === "range") {
      setPreview(null);
    }
  };

  /**
   * Previews the range up to `date`, or clears the preview with `null`.
   */
  const previewRange = (date: Date | null) => {
    if (canPreviewRange.value) {
      setPreview(date);
    }
  };

  return { select, getCell, previewRange };
}
