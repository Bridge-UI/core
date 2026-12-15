<script setup lang="ts">
// ** External Imports
import { isNil, isUndefined } from "es-toolkit/compat";
import { computed, inject, ref, useAttrs } from "vue";

// ** Core Imports
import { cn } from "@bridge-ui/core/Utils";

// ** Local Imports
import {
  getControlGroupOptionClass,
  mergeControlGroupDescriptionIds,
} from "@/Components/ControlGroup/controlGroup.utils";
import { RADIO_GROUP_INJECTION_KEY } from "@/Components/ControlGroup/controlGroupInjectionKey";
import {
  FORM_CONTROL_CHROME_SLOT_NAMES,
  FormControl,
} from "@/Components/FormControl";
import { useRadio } from "@/Components/Radio/composables/useRadio";
import type { RadioOwnProps, RadioSlots } from "@/Components/Radio/radio.types";
import { presentSlotNames } from "@/Utils";

const attrs = useAttrs();
const group = inject(RADIO_GROUP_INJECTION_KEY, null);

defineSlots<RadioSlots>();

defineOptions({ inheritAttrs: false });

const props = defineProps<RadioOwnProps>();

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

function getRadioProps() {
  const radioProps = { ...attrs, ...props };

  if (!group || isUndefined(props.value)) {
    return radioProps;
  }

  const groupCustomProps = group.customProps.value?.option;
  const customProps = {
    ...groupCustomProps,
    ...props.customProps,
    input: {
      ...groupCustomProps?.input,
      ...props.customProps?.input,
      "aria-describedby": mergeControlGroupDescriptionIds(
        group.ariaDescribedBy.value,
        groupCustomProps?.input?.["aria-describedby"],
        props.customProps?.input?.["aria-describedby"],
      ),
    },
  };

  return {
    ...radioProps,
    customProps,
    defaultChecked: false,
    hideErrorMessage: true,
    name: group.name.value,
    size: props.size ?? group.size.value,
    color: props.color ?? group.color.value,
    error: Boolean(props.error || group.error.value),
    disabled: Boolean(props.disabled || group.disabled.value),
    readonly: Boolean(props.readonly || group.readonly.value),
    required: Boolean(props.required || group.required.value),
    class: cn(
      getControlGroupOptionClass(
        group.variant.value,
        group.classes.value?.option,
      ),
      attrs.class,
    ),
  };
}

const {
  merged,
  dotBind,
  fieldBind,
  inputBind,
  isChecked,
  formControl,
  controlBind,
} = useRadio(
  getRadioProps,
  {
    size: "md",
    rounded: "full",
    color: "primary",
  },
  modelRef,
);

function onChange() {
  if (group && !isUndefined(props.value)) {
    if (!group.readonly.value && !group.disabled.value && !props.disabled) {
      group.onSelect(props.value);
    }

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
