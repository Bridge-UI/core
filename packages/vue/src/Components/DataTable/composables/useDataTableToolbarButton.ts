// ** External Imports
import { ref } from "vue";

/**
 * Toolbar button state: the tooltip shows only while a narrow toolbar hides
 * the label (container query on `@container/toolbar`).
 */
export function useDataTableToolbarButton() {
  const tooltipShow = ref(false);

  const labelRef = ref<null | HTMLSpanElement>(null);

  /**
   * The label is `sr-only` (absolutely positioned) in a narrow toolbar.
   */
  function isLabelHidden() {
    const label = labelRef.value;

    if (!label) {
      return false;
    }

    return getComputedStyle(label).position === "absolute";
  }

  function onTooltipShowChange(next: boolean) {
    tooltipShow.value = next && isLabelHidden();
  }

  return {
    labelRef,
    tooltipShow,
    onTooltipShowChange,
  };
}
