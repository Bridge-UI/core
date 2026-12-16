// ** External Imports
import type { Ref } from "vue";

// ** Core Imports
import type { SelectValue } from "@bridge-ui/core/Domain";

// ** Local Imports
import { useSelectionGroup } from "@/Components/FormControl/composables/useSelectionGroup";
import { SWITCH_GROUP_INJECTION_KEY } from "@/Components/FormControl/controlGroupInjectionKey";
import type { SwitchGroupOwnProps } from "@/Components/SwitchGroup/switchGroup.types";

export function useSwitchGroup(
  props: SwitchGroupOwnProps,
  model: Ref<undefined | SelectValue[]>,
) {
  return useSelectionGroup(props, model, SWITCH_GROUP_INJECTION_KEY, "Switch");
}
