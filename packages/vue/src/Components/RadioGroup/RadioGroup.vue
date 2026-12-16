<script setup lang="ts">
// ** Core Imports
import type { SelectValue } from "@bridge-ui/core/Domain";

// ** Local Imports
import ControlGroupFrame from "@/Components/FormControl/ControlGroupFrame.vue";
import { useRadioGroup } from "@/Components/RadioGroup/composables/useRadioGroup";
import type {
  RadioGroupOwnProps,
  RadioGroupSlots,
} from "@/Components/RadioGroup/radioGroup.types";

defineSlots<RadioGroupSlots>();

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<RadioGroupOwnProps>(), {
  error: false,
  disabled: false,
  readonly: false,
});

const model = defineModel<null | SelectValue>();

const { rootBind } = useRadioGroup(props, model);
</script>

<template>
  <ControlGroupFrame v-bind="rootBind">
    <slot />
  </ControlGroupFrame>
</template>
