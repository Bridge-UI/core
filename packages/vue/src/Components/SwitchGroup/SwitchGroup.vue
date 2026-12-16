<script setup lang="ts">
// ** Core Imports
import type { SelectValue } from "@bridge-ui/core/Domain";

// ** Local Imports
import ControlGroupFrame from "@/Components/FormControl/ControlGroupFrame.vue";
import { useSwitchGroup } from "@/Components/SwitchGroup/composables/useSwitchGroup";
import type {
  SwitchGroupOwnProps,
  SwitchGroupSlots,
} from "@/Components/SwitchGroup/switchGroup.types";

defineSlots<SwitchGroupSlots>();

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<SwitchGroupOwnProps>(), {
  error: false,
  disabled: false,
  readonly: false,
});

const model = defineModel<SelectValue[]>();

const { rootBind } = useSwitchGroup(props, model);
</script>

<template>
  <ControlGroupFrame v-bind="rootBind">
    <slot />
  </ControlGroupFrame>
</template>
