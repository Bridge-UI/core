<script setup lang="ts">
// ** External Imports
import { useAttrs } from "vue";

// ** Core Imports
import { cn } from "@bridge-ui/core/Utils";

const attrs = useAttrs();

defineOptions({ inheritAttrs: false });

defineProps<{
  disabled?: boolean;
  error?: boolean;
  readonly?: boolean;
  required?: boolean;
}>();
</script>

<template>
  <fieldset
    v-bind="attrs"
    :disabled="disabled"
    :aria-invalid="error || undefined"
    :aria-readonly="readonly || undefined"
    :aria-required="required || undefined"
    :class="cn('min-w-0 border-0 p-0', attrs.class)"
  >
    <slot />
  </fieldset>
</template>
