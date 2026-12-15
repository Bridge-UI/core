// ** External Imports
import type { Ref } from "vue";

// ** Core Imports
import type { SelectValue } from "@bridge-ui/core/Domain";

// ** Local Imports
import { useControlGroupState } from "@/Components/ControlGroup/composables/useControlGroupState";

export function useRadioGroup(
  model: Ref<null | undefined | SelectValue>,
  defaultValue: null | SelectValue,
) {
  return useControlGroupState(model, defaultValue);
}
