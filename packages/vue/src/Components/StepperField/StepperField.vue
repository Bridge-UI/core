<script setup lang="ts">
// ** External Imports
import { computed } from "vue";

// ** Core Imports
import { cn } from "@bridge-ui/core/Utils";

// ** Local Imports
import { useResolveMessage } from "@/Adapters/I18n";
import {
  FORM_FIELD_CHROME_SLOT_NAMES,
  FormField,
} from "@/Components/FormField";
import { Icon } from "@/Components/Icon";
import { useStepperField } from "@/Components/StepperField/composables/useStepperField";
import type {
  StepperFieldOwnProps,
  StepperFieldSlots,
} from "@/Components/StepperField/stepperField.types";
import { mergePartBind, presentSlotNames, useHoldRepeat } from "@/Utils";

defineSlots<StepperFieldSlots>();

defineOptions({ inheritAttrs: false });

const resolveMessage = useResolveMessage();

const model = defineModel<null | number | string>();

const props = withDefaults(defineProps<StepperFieldOwnProps>(), {
  hideErrorMessage: undefined,
  showDescriptionOnError: undefined,
});

const {
  isSplit,
  decrement,
  formField,
  increment,
  inputBind,
  decrementIcon,
  incrementIcon,
  mergedClasses,
  incrementFirst,
  steppersLocked,
  stepperIconSize,
  controlVariantItem,
} = useStepperField(props);

const incrementHold = useHoldRepeat(
  () => increment(),
  () => ({
    disabled: steppersLocked.value,
  }),
);

const decrementHold = useHoldRepeat(
  () => decrement(),
  () => ({
    disabled: steppersLocked.value,
  }),
);

const chromeSlotNames = computed(() => {
  return FORM_FIELD_CHROME_SLOT_NAMES.filter((name) => {
    if (name === "end") {
      return false;
    }

    if (name === "start" && isSplit.value) {
      return false;
    }

    return true;
  });
});

const incrementBind = computed(() => {
  return mergePartBind(
    props.customProps?.increment,
    {
      type: "button" as const,
      disabled: steppersLocked.value,
      onClick: incrementHold.onPressClick,
      onPointerup: incrementHold.onPressPointerUp,
      onPointerdown: incrementHold.onPressPointerDown,
      "aria-label": resolveMessage("Increment value"),
      onLostpointercapture: incrementHold.onPressLostPointerCapture,
    },
    cn({
      [controlVariantItem.value.button]: true,
      [mergedClasses.value.increment ?? ""]: true,
    }),
  );
});

const decrementBind = computed(() => {
  return mergePartBind(
    props.customProps?.decrement,
    {
      type: "button" as const,
      disabled: steppersLocked.value,
      onClick: decrementHold.onPressClick,
      onPointerup: decrementHold.onPressPointerUp,
      onPointerdown: decrementHold.onPressPointerDown,
      "aria-label": resolveMessage("Decrement value"),
      onLostpointercapture: decrementHold.onPressLostPointerCapture,
    },
    cn({
      [controlVariantItem.value.button]: true,
      [mergedClasses.value.decrement ?? ""]: true,
    }),
  );
});
</script>

<template>
  <FormField :field="formField">
    <template
      #[name]="slotData"
      v-for="name in presentSlotNames(chromeSlotNames, $slots)"
    >
      <slot :name="name" v-bind="slotData || {}" />
    </template>

    <input v-model="model" v-bind="inputBind" />

    <template #start v-if="isSplit">
      <div :class="controlVariantItem.startGroup">
        <button v-bind="decrementBind">
          <Icon
            :icon="decrementIcon"
            :size="stepperIconSize"
            v-bind="props.customProps?.decrementIcon"
          />
        </button>
      </div>
    </template>

    <template #end>
      <div :class="controlVariantItem.endGroup">
        <button v-if="incrementFirst" v-bind="incrementBind">
          <Icon
            :icon="incrementIcon"
            :size="stepperIconSize"
            v-bind="props.customProps?.incrementIcon"
          />
        </button>

        <button v-if="!isSplit" v-bind="decrementBind">
          <Icon
            :icon="decrementIcon"
            :size="stepperIconSize"
            v-bind="props.customProps?.decrementIcon"
          />
        </button>

        <button v-if="!incrementFirst" v-bind="incrementBind">
          <Icon
            :icon="incrementIcon"
            :size="stepperIconSize"
            v-bind="props.customProps?.incrementIcon"
          />
        </button>
      </div>
    </template>
  </FormField>
</template>
