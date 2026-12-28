// ** External Imports
import { useRef, useState } from "react";

/**
 * Toolbar button state: the tooltip shows only while a narrow toolbar hides
 * the label (container query on `@container/toolbar`).
 */
export function useDataTableToolbarButton() {
  const [tooltipShow, setTooltipShow] = useState(false);

  const labelRef = useRef<HTMLSpanElement>(null);

  /**
   * The label is `sr-only` (absolutely positioned) in a narrow toolbar.
   */
  function isLabelHidden() {
    const label = labelRef.current;

    if (!label) {
      return false;
    }

    return getComputedStyle(label).position === "absolute";
  }

  function onTooltipShowChange(next: boolean) {
    setTooltipShow(next && isLabelHidden());
  }

  return {
    labelRef,
    tooltipShow,
    onTooltipShowChange,
  };
}
