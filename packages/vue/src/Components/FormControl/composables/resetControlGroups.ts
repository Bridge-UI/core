// ** External Imports
import { provide } from "vue";

// ** Local Imports
import {
  CHECKBOX_GROUP_INJECTION_KEY,
  RADIO_GROUP_INJECTION_KEY,
  SWITCH_GROUP_INJECTION_KEY,
} from "@/Components/FormControl/controlGroupInjectionKey";

/**
 * Keeps the controls rendered by a component out of the group around it. Call
 * it in the setup of components with internal controls.
 */
export function resetControlGroups() {
  provide(RADIO_GROUP_INJECTION_KEY, null);
  provide(SWITCH_GROUP_INJECTION_KEY, null);
  provide(CHECKBOX_GROUP_INJECTION_KEY, null);
}
