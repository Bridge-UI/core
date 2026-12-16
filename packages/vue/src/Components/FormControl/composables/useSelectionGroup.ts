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
import { joinIdRefs } from "@bridge-ui/core/Utils";

// ** Local Imports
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
 */
export function useSelectionGroup<TColor, TSize>(
  props: SelectionGroupProps<TColor, TSize>,
  model: Ref<undefined | SelectValue[]>,
  injectionKey: InjectionKey<null | ComputedRef<
    SelectionGroupContextValue<TColor, TSize>
  >>,
) {
  const attrs = useAttrs();
  const groupId = useId();

  const selection = useControlGroupSelection(props, model);

  const ariaDescribedBy = computed(() => {
    return joinIdRefs(attrs["aria-describedby"] as string | undefined);
  });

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
        ariaDescribedBy: ariaDescribedBy.value,
        name: getControlGroupName(props.name, groupId),
      };
    },
  );

  provide(injectionKey, contextValue);

  const rootBind = computed(() => {
    return {
      ...attrs,
      error: props.error,
      disabled: props.disabled,
      readonly: props.readonly,
      groupName: contextValue.value.name,
    };
  });

  return {
    rootBind,
    contextValue,
  };
}
