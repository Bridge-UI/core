// ** Core Imports
import type { SelectValue } from "@bridge-ui/core/Domain";

// ** Local Imports
import { useControlGroupState } from "@/Components/FormControl/hooks/useControlGroupState";

export interface UseRadioGroupOptions {
  defaultValue?: null | SelectValue;
  onChange?: (value: null | SelectValue) => void;
  value?: null | SelectValue;
}

export function useRadioGroup({
  value,
  onChange,
  defaultValue,
}: UseRadioGroupOptions) {
  return useControlGroupState(value, defaultValue ?? null, onChange);
}
