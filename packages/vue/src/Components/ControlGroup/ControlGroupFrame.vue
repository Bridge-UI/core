<script setup lang="ts">
// ** External Imports
import clsx from "clsx";
import { computed, useAttrs, useSlots } from "vue";

// ** Core Imports
import { cn } from "@bridge-ui/core/Utils";

// ** Local Imports
import type {
  ControlGroupClasses,
  ControlGroupCustomProps,
  ControlGroupOrientation,
  ControlGroupVariant,
} from "@/Components/ControlGroup/controlGroup.types";
import { getControlGroupOptionsClass } from "@/Components/ControlGroup/controlGroup.utils";

interface ControlGroupFrameProps {
  classes?: ControlGroupClasses;
  columns?: number;
  customProps?: ControlGroupCustomProps;
  description?: string;
  disabled?: boolean;
  error?: boolean;
  errorMessage?: string;
  groupId: string;
  hideErrorMessage?: boolean;
  label?: string;
  orientation?: ControlGroupOrientation;
  readonly?: boolean;
  required?: boolean;
  variant?: ControlGroupVariant;
}

const attrs = useAttrs();
const slots = useSlots();

defineSlots<{
  default?: () => unknown;
  description?: () => unknown;
  errorMessage?: () => unknown;
  legend?: () => unknown;
}>();

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<ControlGroupFrameProps>(), {
  error: false,
  disabled: false,
  readonly: false,
  required: false,
  variant: "default",
  hideErrorMessage: false,
  orientation: "vertical",
});

const showDescription = computed(() => {
  return Boolean(props.description || slots.description) && !props.error;
});

const showError = computed(() => {
  return Boolean(props.error && (props.errorMessage || slots.errorMessage));
});

const describedBy = computed(() => {
  return [
    attrs["aria-describedby"],
    props.customProps?.fieldset?.["aria-describedby"],
    showDescription.value ? `${props.groupId}-description` : undefined,
    showError.value ? `${props.groupId}-error` : undefined,
  ]
    .filter(Boolean)
    .join(" ");
});

const optionsClass = computed(() => {
  return getControlGroupOptionsClass(
    props.orientation,
    props.columns,
    cn(props.customProps?.options?.class, props.classes?.options),
  );
});

const optionsStyle = computed(() => {
  return [
    props.customProps?.options?.style,
    props.columns && props.columns > 0
      ? { "--bridge-control-group-columns": Math.floor(props.columns) }
      : undefined,
  ];
});

const rootClass = computed(() => {
  return cn({
    "min-w-0 border-0 p-0": true,
    [clsx(
      attrs.class,
      props.customProps?.fieldset?.class,
      props.classes?.root,
    )]: true,
  });
});

const legendClass = computed(() => {
  return cn({
    "mb-2 font-medium text-dark-900 dark:text-dark-100": true,
    [clsx(props.customProps?.legend?.class, props.classes?.legend)]: true,
  });
});

const descriptionClass = computed(() => {
  return cn({
    "mt-2 text-sm text-dark-600 dark:text-dark-300": true,
    [clsx(props.customProps?.description?.class, props.classes?.description)]:
      true,
  });
});

const errorMessageClass = computed(() => {
  return cn({
    "mt-2 min-h-5 text-sm text-error-600": true,
    [clsx(props.customProps?.errorMessage?.class, props.classes?.errorMessage)]:
      true,
  });
});

const hasLegend = computed(() => {
  return Boolean(props.label || slots.legend);
});
</script>

<template>
  <fieldset
    :class="rootClass"
    :aria-invalid="error || undefined"
    :aria-readonly="readonly || undefined"
    :aria-required="required || undefined"
    :aria-describedby="describedBy || undefined"
    v-bind="{ ...attrs, ...customProps?.fieldset }"
    :disabled="disabled || customProps?.fieldset?.disabled"
  >
    <legend v-if="hasLegend" v-bind="customProps?.legend" :class="legendClass">
      <slot name="legend">{{ label }}</slot>

      <span v-if="required" aria-hidden="true" class="ms-1 text-error-600">
        *
      </span>
    </legend>

    <div
      :style="optionsStyle"
      :data-variant="variant"
      v-bind="customProps?.options"
      :class="cn(optionsClass, customProps?.options?.class)"
    >
      <slot />
    </div>

    <p
      v-if="showDescription"
      :class="descriptionClass"
      :id="`${groupId}-description`"
      v-bind="customProps?.description"
    >
      <slot name="description">{{ description }}</slot>
    </p>

    <p
      v-if="!hideErrorMessage"
      :id="`${groupId}-error`"
      :class="errorMessageClass"
      v-bind="customProps?.errorMessage"
      :aria-hidden="showError ? undefined : true"
    >
      <slot v-if="showError" name="errorMessage">{{ errorMessage }}</slot>
    </p>
  </fieldset>
</template>
