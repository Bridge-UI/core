// ** External Imports
import { isNil } from "es-toolkit/compat";
import { useState } from "react";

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
import { derived } from "@/Utils";

/**
 * Behavior settings read by {@link useCalendarPanelBase}.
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
  config: CalendarPanelConfig;

  /**
   * Unit of each tile.
   */
  granularity: CalendarPanelOptions["granularity"];

  /**
   * Called when the hovered date of an incomplete range changes.
   */
  onPreviewDateChange?: (date: Date | null) => void;

  /**
   * Controlled hovered date. When omitted, the hook keeps its own.
   */
  previewDate?: Date | null;
};

/**
 * Tile state shared by CalendarYear and CalendarMonth: disabled, selected and
 * range preview of each tile, and the guards of a pick.
 */
export function useCalendarPanelBase(options: UseCalendarPanelBaseOptions) {
  const adapter = useDateAdapter();
  const { config, granularity } = options;

  const [uncontrolledPreview, setUncontrolledPreview] = useState<Date | null>(
    null,
  );

  const panelOptions = derived((): CalendarPanelOptions => {
    return {
      ...config,
      adapter,
      granularity,
      mode: resolveDatePickerMode(config),
      previewDate: options.previewDate ?? uncontrolledPreview,
    };
  });

  const canPreviewRange = derived(() => {
    return canPreviewCalendarRange({
      ...panelOptions,
      value: config.selection,
    });
  });

  const setPreview = (date: Date | null) => {
    if (isNil(options.previewDate)) {
      setUncontrolledPreview(date);
    }

    options.onPreviewDateChange?.(date);
  };

  const getCell = (tile: CalendarPanelTile) => {
    return resolveCalendarPanelCell(tile, panelOptions);
  };

  /**
   * Runs `commit` when `tile` can be picked.
   */
  const select = (tile: CalendarPanelTile, commit: () => void) => {
    if (config.disabled || config.readOnly) {
      return;
    }

    if (isCalendarPanelDateDisabled(tile, panelOptions)) {
      return;
    }

    commit();

    if (panelOptions.mode === "range") {
      setPreview(null);
    }
  };

  /**
   * Previews the range up to `date`, or clears the preview with `null`.
   */
  const previewRange = (date: Date | null) => {
    if (canPreviewRange) {
      setPreview(date);
    }
  };

  return { select, getCell, previewRange };
}
