// ** Core Imports
import type { SelectValue } from "@bridge-ui/core/Domain";

// ** Local Imports
import { useControlGroupState } from "@/Components/FormControl/hooks/useControlGroupState";

export interface UseSwitchGroupOptions {
  defaultValue?: SelectValue[];
  onChange?: (value: SelectValue[]) => void;
  value?: SelectValue[];
}

export function useSwitchGroup({
  value,
  onChange,
  defaultValue,
}: UseSwitchGroupOptions) {
  return useControlGroupState(value, defaultValue ?? [], onChange);
}
