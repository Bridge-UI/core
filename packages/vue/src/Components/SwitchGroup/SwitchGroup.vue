<script setup lang="ts">
// ** Core Imports
import type { SelectValue } from "@bridge-ui/core/Domain";

// ** Local Imports
import { CONTROL_GROUP_FIELD_SLOT_NAMES } from "@/Components/FormControl/controlGroup.types";
import ControlGroupFrame from "@/Components/FormControl/ControlGroupFrame.vue";
import { useSwitchGroup } from "@/Components/SwitchGroup/composables/useSwitchGroup";
import type {
  SwitchGroupOwnProps,
  SwitchGroupSlots,
} from "@/Components/SwitchGroup/switchGroup.types";
import { presentSlotNames } from "@/Utils";

defineSlots<SwitchGroupSlots>();

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<SwitchGroupOwnProps>(), {
  error: false,
  disabled: false,
  readonly: false,
  required: false,
});

const model = defineModel<SelectValue[]>();

const { rootBind } = useSwitchGroup(props, model);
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
