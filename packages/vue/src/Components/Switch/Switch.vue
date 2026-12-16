<script setup lang="ts">
// ** External Imports
import { inject, useAttrs } from "vue";

// ** Local Imports
import {
  FORM_CONTROL_CHROME_SLOT_NAMES,
  FormControl,
} from "@/Components/FormControl";
import { useControlGroupToggle } from "@/Components/FormControl/composables/useControlGroupToggle";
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

const props = withDefaults(defineProps<SwitchOwnProps>(), {
  error: undefined,
  disabled: undefined,
  readonly: undefined,
  required: undefined,
  hideErrorMessage: undefined,
});

const model = defineModel<boolean | undefined>({ default: undefined });

const { checked, onChange } = useControlGroupToggle(group, props, model);

const { fieldBind, inputBind, isChecked, thumbBind, trackBind, formControl } =
  useSwitch(
    () => ({ ...attrs, ...props }),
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
