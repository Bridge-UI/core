// ** Local Imports
import type { CheckboxGroupProps } from "@/Components/CheckboxGroup/checkboxGroup.types";
import { useSelectionGroup } from "@/Components/FormControl/hooks/useSelectionGroup";

export function useCheckboxGroup(props: CheckboxGroupProps) {
  return useSelectionGroup(props, "Checkbox");
}
