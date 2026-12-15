<script setup lang="ts">
// ** External Imports
import { isUndefined } from "es-toolkit/compat";
import { computed, inject, useAttrs } from "vue";

// ** Core Imports
import { resolveIconSource } from "@bridge-ui/core/Adapters";
import { cn } from "@bridge-ui/core/Utils";

// ** Local Imports
import { useIconAdapter } from "@/Adapters/Icon";
import type {
  CheckboxOwnProps,
  CheckboxSlots,
} from "@/Components/Checkbox/checkbox.types";
import { useCheckbox } from "@/Components/Checkbox/composables/useCheckbox";
import {
  FORM_CONTROL_CHROME_SLOT_NAMES,
  FormControl,
} from "@/Components/FormControl";
import { useControlGroupToggle } from "@/Components/FormControl/composables/useControlGroupToggle";
import { mergeControlGroupOptionProps } from "@/Components/FormControl/controlGroup.utils";
import { CHECKBOX_GROUP_INJECTION_KEY } from "@/Components/FormControl/controlGroupInjectionKey";
import { presentSlotNames } from "@/Utils";

const attrs = useAttrs();
const group = inject(CHECKBOX_GROUP_INJECTION_KEY, null);

defineSlots<CheckboxSlots>();

defineOptions({ inheritAttrs: false });

const props = defineProps<CheckboxOwnProps>();

const model = defineModel<boolean | undefined>({ default: undefined });

const { checked, onChange, groupValue } = useControlGroupToggle(
  group,
  props,
  attrs,
  model,
);

const iconAdapter = useIconAdapter();

const CheckIcon = computed(() => {
  return resolveIconSource("check", iconAdapter.value);
});

const {
  merged,
  iconBind,
  inputRef,
  fieldBind,
  inputBind,
  isChecked,
  formControl,
  controlBind,
} = useCheckbox(
  () => {
    const checkboxProps = { ...attrs, ...props };

    if (!group) {
      return checkboxProps;
    }

    const customProps = mergeControlGroupOptionProps(
      undefined,
      props.customProps,
      group.ariaDescribedBy.value,
    );

    const inheritedProps = {
      ...checkboxProps,
      customProps,
      size: props.size ?? group.size.value,
      color: props.color ?? group.color.value,
      variant: props.variant ?? group.variant.value,
      hideErrorMessage: props.hideErrorMessage ?? true,
      error: Boolean(props.error || group.error.value),
      disabled: Boolean(props.disabled || group.disabled.value),
      readonly: Boolean(props.readonly || group.readonly.value),
    };

    if (isUndefined(groupValue.value)) {
      return inheritedProps;
    }

    return {
      ...inheritedProps,
      name: group.name.value,
      disabled: group.isOptionDisabled(groupValue.value, props.disabled),
    };
  },
  {
    size: "md",
    rounded: "sm",
    color: "primary",
  },
  checked,
);
</script>

<template>
  <FormControl :field="formControl">
    <template
      #[name]="slotData"
      v-for="name in presentSlotNames(FORM_CONTROL_CHROME_SLOT_NAMES, $slots)"
    >
      <slot :name="name" v-bind="slotData || {}" />
    </template>

    <label v-bind="fieldBind" :for="formControl.controlId.value">
      <input
        ref="inputRef"
        v-bind="inputBind"
        :checked="isChecked"
        v-on:change="onChange"
        v-on:click="formControl.preventReadonlyChange"
      />

      <span v-bind="controlBind">
        <component
          :is="CheckIcon"
          :stroke-width="3"
          v-if="isChecked && !merged.indeterminate"
          :class="cn('h-[65%] w-[65%]', iconBind.class)"
        />

        <span
          v-else-if="merged.indeterminate"
          class="block h-0.5 w-[55%] rounded-full bg-white"
        />
      </span>
    </label>
  </FormControl>
</template>
