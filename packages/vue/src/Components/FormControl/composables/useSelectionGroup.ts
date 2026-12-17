// ** External Imports
import {
  computed,
  provide,
  useAttrs,
  useId,
  type ComputedRef,
  type InjectionKey,
  type Ref,
} from "vue";

// ** Core Imports
import {
  getControlGroupName,
  type ControlGroupContextBase,
  type ControlGroupSelectionState,
  type SelectValue,
} from "@bridge-ui/core/Domain";

// ** Local Imports
import { useControlGroupField } from "@/Components/FormControl/composables/useControlGroupField";
import { useControlGroupSelection } from "@/Components/FormControl/composables/useControlGroupSelection";
import type { ControlGroupOwnProps } from "@/Components/FormControl/controlGroup.types";

type SelectionGroupProps<TColor, TSize> = ControlGroupOwnProps & {
  color?: TColor;
  defaultValue?: SelectValue[];
  max?: number;
  size?: TSize;
};

type SelectionGroupContextValue<TColor, TSize> = ControlGroupSelectionState &
  ControlGroupContextBase<TColor, TSize>;

/**
 * State and binds of the groups that hold several values: `CheckboxGroup` and
 * `SwitchGroup`. Provides the state to the controls through `injectionKey`.
 * `componentName` is the registry key of the options.
 */
export function useSelectionGroup<TColor, TSize>(
  props: SelectionGroupProps<TColor, TSize>,
  model: Ref<undefined | SelectValue[]>,
  injectionKey: InjectionKey<null | ComputedRef<
    SelectionGroupContextValue<TColor, TSize>
  >>,
  componentName: "Switch" | "Checkbox",
) {
  const attrs = useAttrs();
  const groupId = useId();

  const selection = useControlGroupSelection(props, model);

  const field = useControlGroupField(props, groupId, componentName);

  const contextValue = computed(
    (): SelectionGroupContextValue<TColor, TSize> => {
      return {
        ...selection.value,
        size: props.size,
        color: props.color,
        variant: props.variant,
        error: props.error === true,
        disabled: props.disabled === true,
        readonly: props.readonly === true,
        ariaDescribedBy: field.value.describedBy,
        name: getControlGroupName(props.name, groupId),
      };
    },
  );

  provide(injectionKey, contextValue);

  const rootBind = computed(() => {
    return {
      ...attrs,
      error: props.error,
      field: field.value,
      disabled: props.disabled,
      readonly: props.readonly,
      required: props.required,
      groupName: contextValue.value.name,
    };
  });

  return {
    rootBind,
    contextValue,
  };
}
