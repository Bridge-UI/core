<script setup lang="ts">
// ** External Imports
import { inject, useAttrs } from "vue";

// ** Local Imports
import {
  FORM_CONTROL_CHROME_SLOT_NAMES,
  FormControl,
} from "@/Components/FormControl";
import { RADIO_GROUP_INJECTION_KEY } from "@/Components/FormControl/controlGroupInjectionKey";
import { useRadio } from "@/Components/Radio/composables/useRadio";
import { useRadioModel } from "@/Components/Radio/composables/useRadioModel";
import type { RadioOwnProps, RadioSlots } from "@/Components/Radio/radio.types";
import { presentSlotNames } from "@/Utils";

const attrs = useAttrs();
const group = inject(RADIO_GROUP_INJECTION_KEY, null);

defineSlots<RadioSlots>();

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<RadioOwnProps>(), {
  error: undefined,
  disabled: undefined,
  readonly: undefined,
  required: undefined,
  hideErrorMessage: undefined,
});

const model = defineModel<number | string>();

const { inputRef, onChange, selectedValue } = useRadioModel(
  group,
  props,
  model,
);

const { dotBind, fieldBind, inputBind, isChecked, formControl, controlBind } =
  useRadio(
    () => ({ ...attrs, ...props }),
    {
      size: "md",
      rounded: "full",
      color: "primary",
    },
    selectedValue,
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
        <span v-bind="dotBind" />
      </span>
    </label>
  </FormControl>
</template>
