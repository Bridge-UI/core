<script setup lang="ts">
// ** Core Imports
import type { SelectValue } from "@bridge-ui/core/Domain";

// ** Local Imports
import type {
  CheckboxGroupOwnProps,
  CheckboxGroupSlots,
} from "@/Components/CheckboxGroup/checkboxGroup.types";
import { useCheckboxGroup } from "@/Components/CheckboxGroup/composables/useCheckboxGroup";
import ControlGroupFrame from "@/Components/FormControl/ControlGroupFrame.vue";

defineSlots<CheckboxGroupSlots>();

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<CheckboxGroupOwnProps>(), {
  error: false,
  disabled: false,
  readonly: false,
});

const model = defineModel<SelectValue[]>();

const { rootBind } = useCheckboxGroup(props, model);
</script>

<template>
  <ControlGroupFrame v-bind="rootBind">
    <slot />
  </ControlGroupFrame>
</template>
