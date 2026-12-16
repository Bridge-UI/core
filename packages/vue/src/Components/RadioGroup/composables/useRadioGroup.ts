// ** External Imports
import { computed, provide, useAttrs, useId, type Ref } from "vue";

// ** Core Imports
import { getControlGroupName, type SelectValue } from "@bridge-ui/core/Domain";
import { joinIdRefs } from "@bridge-ui/core/Utils";

// ** Local Imports
import { useControlGroupState } from "@/Components/FormControl/composables/useControlGroupState";
import {
  RADIO_GROUP_INJECTION_KEY,
  type RadioGroupContextValue,
} from "@/Components/FormControl/controlGroupInjectionKey";
import type { RadioGroupOwnProps } from "@/Components/RadioGroup/radioGroup.types";

export function useRadioGroup(
  props: RadioGroupOwnProps,
  model: Ref<null | undefined | SelectValue>,
) {
  const attrs = useAttrs();
  const groupId = useId();

  const { updateValue, currentValue } = useControlGroupState(
    model,
    props.defaultValue ?? null,
  );

  const ariaDescribedBy = computed(() => {
    return joinIdRefs(attrs["aria-describedby"] as string | undefined);
  });

  function onSelect(value: SelectValue) {
    if (!props.disabled && !props.readonly) {
      updateValue(() => value);
    }
  }

  const contextValue = computed((): RadioGroupContextValue => {
    return {
      onSelect,
      size: props.size,
      color: props.color,
      variant: props.variant,
      value: currentValue.value,
      error: props.error === true,
      disabled: props.disabled === true,
      readonly: props.readonly === true,
      ariaDescribedBy: ariaDescribedBy.value,
      name: getControlGroupName(props.name, groupId),
    };
  });

  provide(RADIO_GROUP_INJECTION_KEY, contextValue);

  const rootBind = computed(() => {
    return {
      role: "radiogroup",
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
