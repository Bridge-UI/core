<script setup lang="ts">
// ** External Imports
import { isNil, isUndefined } from "es-toolkit/compat";
import { computed, inject, nextTick, ref, useAttrs } from "vue";

// ** Core Imports
import { syncControlGroupRadios } from "@bridge-ui/core/Domain";

// ** Local Imports
import {
  FORM_CONTROL_CHROME_SLOT_NAMES,
  FormControl,
} from "@/Components/FormControl";
import { RADIO_GROUP_INJECTION_KEY } from "@/Components/FormControl/controlGroupInjectionKey";
import { useRadio } from "@/Components/Radio/composables/useRadio";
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

const uncontrolledChecked = ref(Boolean(props.defaultChecked));

const isControlled = computed(() => {
  return !isUndefined(attrs["onUpdate:modelValue"]) || !isNil(model.value);
});

const modelRef = computed(() => {
  if (group && !isUndefined(props.value)) {
    return group.value.value ?? undefined;
  }

  if (isControlled.value) {
    return model.value;
  }

  if (uncontrolledChecked.value) {
    return props.value;
  }

  return model.value;
});

const {
  merged,
  dotBind,
  fieldBind,
  inputBind,
  isChecked,
  formControl,
  controlBind,
} = useRadio(
  () => ({ ...attrs, ...props }),
  {
    size: "md",
    rounded: "full",
    color: "primary",
  },
  modelRef,
);

async function onChange(event: Event) {
  if (group && !isUndefined(props.value)) {
    if (!props.disabled) {
      group.value.onSelect(props.value);
    }

    // Vue leaves the native state alone when the parent rejects the change.
    await nextTick();
    syncControlGroupRadios(event.target as HTMLInputElement, group.value.value);

    return;
  }

  uncontrolledChecked.value = true;

  if (!isNil(merged.value.value)) {
    model.value = merged.value.value;
  }
}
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
