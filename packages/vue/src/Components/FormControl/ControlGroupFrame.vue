<script setup lang="ts">
// ** External Imports
import { computed, useAttrs, type FieldsetHTMLAttributes } from "vue";

// ** Core Imports
import { cn } from "@bridge-ui/core/Utils";

const attrs = useAttrs();

defineOptions({ inheritAttrs: false });

defineProps<{
  disabled?: boolean;
  error?: boolean;
  groupName: string;
  readonly?: boolean;
}>();

const ariaInvalid = computed(() => {
  return (attrs as FieldsetHTMLAttributes)["aria-invalid"];
});
</script>

<template>
  <fieldset
    v-bind="attrs"
    :disabled="disabled"
    :aria-invalid="error || ariaInvalid"
    :data-bridge-control-group="groupName"
    :class="cn('min-w-0 border-0 p-0', attrs.class)"
    :aria-readonly="(attrs.role === 'radiogroup' && readonly) || undefined"
  >
    <slot />
  </fieldset>
</template>
