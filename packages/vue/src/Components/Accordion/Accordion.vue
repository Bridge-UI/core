<script setup lang="ts">
// ** Core Imports
import type { AccordionValue } from "@bridge-ui/core/Domain";

// ** Local Imports
import type {
  AccordionEmits,
  AccordionOwnProps,
  AccordionSlots,
} from "@/Components/Accordion/accordion.types";
import { useAccordion } from "@/Components/Accordion/composables/useAccordion";

defineSlots<AccordionSlots>();

defineOptions({ inheritAttrs: false });

const emit = defineEmits<AccordionEmits>();

const props = withDefaults(defineProps<AccordionOwnProps>(), {
  disabled: undefined,
  multiple: undefined,
});

const model = defineModel<AccordionValue>({ default: "" });

const { rootBind } = useAccordion(
  props,
  {
    size: "md",
    color: "dark",
    multiple: false,
    disabled: false,
    variant: "default",
  },
  model,
  emit,
);
</script>

<template>
  <div v-bind="rootBind">
    <slot />
  </div>
</template>
