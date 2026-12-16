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
import { CONTROL_GROUP_FIELD_SLOT_NAMES } from "@/Components/FormControl/controlGroup.types";
import { presentSlotNames } from "@/Utils";

defineSlots<CheckboxGroupSlots>();

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<CheckboxGroupOwnProps>(), {
  error: false,
  disabled: false,
  readonly: false,
  required: false,
});

const model = defineModel<SelectValue[]>();

const { rootBind } = useCheckboxGroup(props, model);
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
