// ** External Imports
import type { FieldsetHTMLAttributes } from "react";
import { useId, useMemo } from "react";

// ** Core Imports
import {
  getControlGroupName,
  type ControlGroupContextBase,
  type ControlGroupSelectionState,
  type SelectValue,
} from "@bridge-ui/core/Domain";
import type { MergeHtmlProps } from "@bridge-ui/core/Utils";

// ** Local Imports
import type { ControlGroupOwnProps } from "@/Components/FormControl/controlGroup.types";
import { useControlGroupSelection } from "@/Components/FormControl/hooks/useControlGroupSelection";
import { derived } from "@/Utils";

type SelectionGroupProps<TColor, TSize> = MergeHtmlProps<
  ControlGroupOwnProps & {
    color?: TColor;
    defaultValue?: SelectValue[];
    max?: number;
    onChange?: (value: SelectValue[]) => void;
    size?: TSize;
    value?: SelectValue[];
  },
  FieldsetHTMLAttributes<HTMLFieldSetElement>
>;

type SelectionGroupContextValue<TColor, TSize> = ControlGroupSelectionState &
  ControlGroupContextBase<TColor, TSize>;

/**
 * State and binds of the groups that hold several values: `CheckboxGroup` and
 * `SwitchGroup`.
 */
export function useSelectionGroup<TColor, TSize>(
  props: SelectionGroupProps<TColor, TSize>,
) {
  const groupId = useId();

  const {
    max,
    name,
    size,
    color,
    value,
    variant,
    children,
    onChange,
    defaultValue,
    error = false,
    disabled = false,
    readonly = false,
    ...inheritedAttrs
  } = props;

  const selection = useControlGroupSelection({
    max,
    value,
    disabled,
    onChange,
    readonly,
    defaultValue,
  });

  const inputName = derived(() => {
    return getControlGroupName(name, groupId);
  });

  const ariaDescribedBy = derived(() => {
    return inheritedAttrs["aria-describedby"];
  });

  const contextValue = useMemo((): SelectionGroupContextValue<
    TColor,
    TSize
  > => {
    return {
      ...selection,
      size,
      color,
      error,
      variant,
      disabled,
      readonly,
      name: inputName,
      ariaDescribedBy,
    };
  }, [
    size,
    color,
    error,
    variant,
    disabled,
    readonly,
    inputName,
    selection,
    ariaDescribedBy,
  ]);

  const rootBind = derived(() => {
    return {
      ...inheritedAttrs,
      error,
      disabled,
      readonly,
      groupName: inputName,
    };
  });

  return {
    children,
    rootBind,
    contextValue,
  };
}
