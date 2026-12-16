<script setup lang="ts">
// ** Core Imports
import type { SelectValue } from "@bridge-ui/core/Domain";

// ** Local Imports
import { CONTROL_GROUP_FIELD_SLOT_NAMES } from "@/Components/FormControl/controlGroup.types";
import ControlGroupFrame from "@/Components/FormControl/ControlGroupFrame.vue";
import { useRadioGroup } from "@/Components/RadioGroup/composables/useRadioGroup";
import type {
  RadioGroupOwnProps,
  RadioGroupSlots,
} from "@/Components/RadioGroup/radioGroup.types";
import { presentSlotNames } from "@/Utils";

defineSlots<RadioGroupSlots>();

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<RadioGroupOwnProps>(), {
  error: false,
  disabled: false,
  readonly: false,
  required: false,
});

const model = defineModel<null | SelectValue>();

const { rootBind } = useRadioGroup(props, model);
</script>

<template>
  <ControlGroupFrame v-bind="rootBind">
    <slot />

    <template
      #[name]
      v-for="name in presentSlotNames(CONTROL_GROUP_FIELD_SLOT_NAMES, $slots)"
    >
      <slot :name="name" />
    </template>
  </ControlGroupFrame>
</template>
