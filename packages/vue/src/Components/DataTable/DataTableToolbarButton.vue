<script setup lang="ts">
// ** Local Imports
import type { IconSource } from "@/Adapters/Icon";
import { Button } from "@/Components/Button";
import type { ButtonOwnProps } from "@/Components/Button/button.types";
import { useDataTableToolbarButton } from "@/Components/DataTable/composables/useDataTableToolbarButton";
import { Tooltip } from "@/Components/Tooltip";

defineOptions({ inheritAttrs: false, name: "DataTableToolbarButton" });

defineProps<{
  buttonProps?: Partial<Omit<ButtonOwnProps, "icon">> & Record<string, unknown>;
  endIcon?: IconSource;
  icon: IconSource;
  label: string;
  size?: ButtonOwnProps["size"];
}>();

defineSlots<{
  default?: () => unknown;
}>();

const emit = defineEmits<{
  click: [event: MouseEvent];
  keydown: [event: KeyboardEvent];
}>();

const { labelRef, tooltipShow, onTooltipShowChange } =
  useDataTableToolbarButton();
</script>

<template>
  <Tooltip
    :content="label"
    :model-value="tooltipShow"
    v-on:update:model-value="onTooltipShowChange"
  >
    <template #trigger>
      <Button
        :size="size"
        color="dark"
        type="button"
        variant="outline"
        :start-icon="icon"
        :end-icon="endIcon"
        v-bind="buttonProps"
        v-on:click="emit('click', $event)"
        v-on:keydown="emit('keydown', $event)"
        :classes="{
          root: '@max-xl/toolbar:px-2',
          endIcon: 'hidden @xl/toolbar:inline-flex',
        }"
      >
        <span ref="labelRef" class="sr-only @xl/toolbar:not-sr-only">
          {{ label }}
        </span>

        <slot />
      </Button>
    </template>
  </Tooltip>
</template>
