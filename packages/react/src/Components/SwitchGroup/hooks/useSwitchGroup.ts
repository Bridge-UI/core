// ** Local Imports
import { useSelectionGroup } from "@/Components/FormControl/hooks/useSelectionGroup";
import type { SwitchGroupProps } from "@/Components/SwitchGroup/switchGroup.types";

export function useSwitchGroup(props: SwitchGroupProps) {
  return useSelectionGroup(props, "Switch");
}
