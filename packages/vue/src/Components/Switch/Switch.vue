<script setup lang="ts">
// ** External Imports
import { isUndefined } from "es-toolkit/compat";
import { inject, useAttrs } from "vue";

// ** Core Imports
// ** Local Imports
import {
  FORM_CONTROL_CHROME_SLOT_NAMES,
  FormControl,
} from "@/Components/FormControl";
import { useControlGroupToggle } from "@/Components/FormControl/composables/useControlGroupToggle";
import { mergeControlGroupOptionProps } from "@/Components/FormControl/controlGroup.utils";
import { SWITCH_GROUP_INJECTION_KEY } from "@/Components/FormControl/controlGroupInjectionKey";
import { useSwitch } from "@/Components/Switch/composables/useSwitch";
import type {
  SwitchOwnProps,
  SwitchSlots,
} from "@/Components/Switch/switch.types";
import { presentSlotNames } from "@/Utils";

const attrs = useAttrs();
const group = inject(SWITCH_GROUP_INJECTION_KEY, null);

defineSlots<SwitchSlots>();

defineOptions({ inheritAttrs: false });

const props = defineProps<SwitchOwnProps>();

const model = defineModel<boolean | undefined>({ default: undefined });

const { checked, onChange, groupValue } = useControlGroupToggle(
  group,
  props,
  attrs,
  model,
);

const { fieldBind, inputBind, isChecked, thumbBind, trackBind, formControl } =
  useSwitch(
    () => {
      const switchProps = { ...attrs, ...props };

      if (!group) {
        return switchProps;
      }

      const inheritedProps = {
        ...switchProps,
        size: props.size ?? group.size.value,
        color: props.color ?? group.color.value,
        variant: props.variant ?? group.variant.value,
        hideErrorMessage: props.hideErrorMessage ?? true,
        error: Boolean(props.error || group.error.value),
        disabled: Boolean(props.disabled || group.disabled.value),
        readonly: Boolean(props.readonly || group.readonly.value),
        customProps: mergeControlGroupOptionProps(
          undefined,
          props.customProps,
          group.ariaDescribedBy.value,
        ),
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
      rounded: "full",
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

    <label v-bind="fieldBind">
      <input
        v-bind="inputBind"
        :checked="isChecked"
        v-on:change="onChange"
        v-on:click="formControl.preventReadonlyChange"
      />

      <span v-bind="trackBind" />

      <span v-bind="thumbBind" />
    </label>
  </FormControl>
</template>
