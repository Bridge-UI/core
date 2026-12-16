// ** External Imports
import { isNull, isUndefined } from "es-toolkit/compat";
import type { ChangeEvent } from "react";

// ** Core Imports
import {
  inheritControlGroupProps,
  resolveControlGroupValue,
  type ControlGroupInheritedProps,
  type ControlGroupInheritedState,
  type ControlGroupSelectionState,
} from "@bridge-ui/core/Domain";

// ** Local Imports
import { derived } from "@/Utils";

type ControlGroupToggleProps = ControlGroupInheritedProps & {
  checked?: boolean;
  name?: string;
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
  value?: unknown;
};

type ControlGroupToggleContext<TProps extends ControlGroupToggleProps> =
  ControlGroupSelectionState &
    ControlGroupInheritedState<TProps> & { name: string };

/**
 * Returns the props of a checkbox or switch merged with the state of its
 * group. Without a group, the props are returned unchanged.
 */
export function useControlGroupToggle<TProps extends ControlGroupToggleProps>(
  group: null | ControlGroupToggleContext<TProps>,
  props: TProps,
): TProps {
  const groupValue = derived(() => {
    return resolveControlGroupValue(props.value);
  });

  if (isNull(group)) {
    return props;
  }

  const inheritedProps = inheritControlGroupProps(props, group);

  if (isUndefined(groupValue)) {
    return inheritedProps;
  }

  return {
    ...inheritedProps,
    name: group.name,
    checked: group.isSelected(groupValue),
    disabled: group.isOptionDisabled(groupValue) || props.disabled,
    onChange: (event: ChangeEvent<HTMLInputElement>) => {
      props.onChange?.(event);
      group.onToggle(groupValue, event.target);
    },
  };
}
