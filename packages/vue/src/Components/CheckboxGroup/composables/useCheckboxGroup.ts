// ** External Imports
import type { Ref } from "vue";

// ** Core Imports
import type { SelectValue } from "@bridge-ui/core/Domain";

// ** Local Imports
import type { CheckboxGroupOwnProps } from "@/Components/CheckboxGroup/checkboxGroup.types";
import { useSelectionGroup } from "@/Components/FormControl/composables/useSelectionGroup";
import { CHECKBOX_GROUP_INJECTION_KEY } from "@/Components/FormControl/controlGroupInjectionKey";

export function useCheckboxGroup(
  props: CheckboxGroupOwnProps,
  model: Ref<undefined | SelectValue[]>,
) {
  return useSelectionGroup(
    props,
    model,
    CHECKBOX_GROUP_INJECTION_KEY,
    "Checkbox",
  );
}
