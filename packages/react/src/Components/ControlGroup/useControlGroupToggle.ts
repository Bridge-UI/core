// ** External Imports
import { isNumber, isString } from "es-toolkit";
import { isNull, isUndefined } from "es-toolkit/compat";
import { useEffect, useRef } from "react";

// ** Core Imports
import type { SelectValue } from "@bridge-ui/core/Domain";

// ** Local Imports
import type {
  CheckboxGroupContextValue,
  SwitchGroupContextValue,
} from "@/Components/ControlGroup/controlGroup.context";
import { derived } from "@/Utils";

export function useControlGroupToggle(
  group: null | SwitchGroupContextValue | CheckboxGroupContextValue,
  value: unknown,
  disabled: boolean | undefined,
) {
  const unregisterOption = useRef<undefined | (() => void)>(undefined);

  const groupValue = derived<undefined | SelectValue>(() => {
    if (isNumber(value) || isString(value)) {
      return value;
    }

    return undefined;
  });

  const registerOption = derived(() => {
    return group?.registerOption;
  });

  const isGrouped = derived(() => {
    return !isNull(group) && !isUndefined(groupValue);
  });

  useEffect(() => {
    if (isGrouped && !isUndefined(groupValue) && registerOption) {
      return () => {
        unregisterOption.current?.();
        unregisterOption.current = undefined;
      };
    }

    return undefined;
  }, [isGrouped, groupValue, registerOption]);

  useEffect(() => {
    if (isGrouped && !isUndefined(groupValue)) {
      unregisterOption.current = registerOption?.(
        groupValue,
        Boolean(disabled),
      );
    }
  }, [disabled, isGrouped, groupValue, registerOption]);

  return { isGrouped, groupValue };
}
