// ** Core Imports
import type { SelectValue } from "@bridge-ui/core/Domain";

// ** Local Imports
import { useControlGroupState } from "@/Components/ControlGroup/useControlGroupState";

export interface UseCheckboxGroupOptions {
  defaultValue?: SelectValue[];
  onChange?: (value: SelectValue[]) => void;
  value?: SelectValue[];
}

export function useCheckboxGroup({
  value,
  onChange,
  defaultValue,
}: UseCheckboxGroupOptions) {
  return useControlGroupState(value, defaultValue ?? [], onChange);
}
