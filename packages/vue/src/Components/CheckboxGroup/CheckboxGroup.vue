<script setup lang="ts">
// ** External Imports
import { isString } from "es-toolkit";
import { isUndefined } from "es-toolkit/compat";
import { computed, provide, ref, useAttrs, useId, useSlots } from "vue";

// ** Core Imports
import {
  isControlGroupValueSelected,
  toggleAllControlGroupValues,
  toggleControlGroupValue,
  type ControlGroupOption,
  type SelectValue,
} from "@bridge-ui/core/Domain";

// ** Local Imports
import { Checkbox } from "@/Components/Checkbox";
import type {
  CheckboxGroupOwnProps,
  CheckboxGroupSlots,
} from "@/Components/CheckboxGroup/checkboxGroup.types";
import { useCheckboxGroup } from "@/Components/CheckboxGroup/composables/useCheckboxGroup";
import {
  getControlGroupName,
  mergeControlGroupDescriptionIds,
} from "@/Components/ControlGroup/controlGroup.utils";
import ControlGroupFrame from "@/Components/ControlGroup/ControlGroupFrame.vue";
import { CHECKBOX_GROUP_INJECTION_KEY } from "@/Components/ControlGroup/controlGroupInjectionKey";

const groupId = useId();
const attrs = useAttrs();
const externalSlots = useSlots();

defineSlots<CheckboxGroupSlots>();

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<CheckboxGroupOwnProps>(), {
  error: false,
  disabled: false,
  readonly: false,
  required: false,
  variant: "default",
  hideErrorMessage: false,
  orientation: "vertical",
});

const model = defineModel<SelectValue[]>();

const registeredOptions = ref<ControlGroupOption[]>([]);

const { setValue, currentValue } = useCheckboxGroup(
  model,
  props.defaultValue ?? [],
);

const inputName = computed(() => {
  return getControlGroupName(props.name, groupId);
});

const options = computed(() => {
  return registeredOptions.value;
});

const selected = computed(() => {
  return currentValue.value;
});

const maxSelected = computed(() => {
  if (isUndefined(props.max)) {
    return undefined;
  }

  return Math.max(0, Math.floor(props.max));
});

const enabledOptions = computed(() => {
  return options.value.filter((option) => !option.disabled);
});

const enabledSelectedCount = computed(() => {
  return enabledOptions.value.filter((option) => {
    return isControlGroupValueSelected(selected.value, option.value);
  }).length;
});

const allEnabledSelected = computed(() => {
  return (
    enabledOptions.value.length > 0 &&
    enabledSelectedCount.value === enabledOptions.value.length
  );
});

const partiallySelected = computed(() => {
  return enabledSelectedCount.value > 0 && !allEnabledSelected.value;
});

const showDescription = computed(() => {
  return (
    Boolean(props.description || externalSlots.description) && !props.error
  );
});

const showError = computed(() => {
  return Boolean(
    props.error && (props.errorMessage || externalSlots.errorMessage),
  );
});

const hasLegend = computed(() => {
  return Boolean(props.label || externalSlots.legend);
});

const ariaDescribedBy = computed(() => {
  return mergeControlGroupDescriptionIds(
    isString(attrs["aria-describedby"]) ? attrs["aria-describedby"] : undefined,
    showDescription.value ? `${groupId}-description` : undefined,
    showError.value ? `${groupId}-error` : undefined,
  );
});

const selectAllCustomProps = computed(() => {
  const optionProps = props.customProps?.option;

  return {
    ...optionProps,
    input: {
      ...optionProps?.input,
      "aria-describedby": mergeControlGroupDescriptionIds(
        ariaDescribedBy.value,
        optionProps?.input?.["aria-describedby"],
      ),
    },
  };
});

function isSelected(value: SelectValue) {
  return isControlGroupValueSelected(selected.value, value);
}

function isOptionDisabled(value: SelectValue, disabled = false) {
  const maxReached =
    !isUndefined(maxSelected.value) &&
    selected.value.length >= maxSelected.value;
  const result =
    props.disabled || disabled || (maxReached && !isSelected(value));

  return result;
}

function registerOption(value: SelectValue, disabled: boolean) {
  const key = String(value);

  const option: ControlGroupOption = {
    value,
    disabled,
    label: String(value),
  };

  const index = registeredOptions.value.findIndex((registered) => {
    return String(registered.value) === key;
  });

  if (index < 0) {
    registeredOptions.value = [...registeredOptions.value, option];
  } else if (registeredOptions.value[index]?.disabled !== disabled) {
    const nextOptions = [...registeredOptions.value];
    nextOptions[index] = option;
    registeredOptions.value = nextOptions;
  }

  return () => {
    registeredOptions.value = registeredOptions.value.filter((registered) => {
      return String(registered.value) !== key;
    });
  };
}

function onToggle(value: SelectValue, checked: boolean) {
  if (props.disabled || props.readonly) {
    return;
  }

  if (checked && isOptionDisabled(value)) {
    return;
  }

  if (checked !== isSelected(value)) {
    setValue(
      toggleControlGroupValue(
        selected.value,
        value,
        options.value,
        maxSelected.value,
      ),
    );
  }
}

function handleSelectAll() {
  if (!props.disabled && !props.readonly) {
    setValue(
      toggleAllControlGroupValues(
        selected.value,
        options.value,
        maxSelected.value,
      ),
    );
  }
}

provide(CHECKBOX_GROUP_INJECTION_KEY, {
  onToggle,
  isSelected,
  registerOption,
  ariaDescribedBy,
  name: inputName,
  isOptionDisabled,
  max: maxSelected,
  value: currentValue,
  size: computed(() => props.size),
  color: computed(() => props.color),
  error: computed(() => props.error),
  classes: computed(() => props.classes),
  disabled: computed(() => props.disabled),
  readonly: computed(() => props.readonly),
  required: computed(() => props.required),
  customProps: computed(() => props.customProps),
  variant: computed(() => props.variant ?? "default"),
});
</script>

<template>
  <ControlGroupFrame
    v-bind="attrs"
    :group-id="groupId"
    :error="props.error"
    :label="props.label"
    :classes="props.classes"
    :columns="props.columns"
    :variant="props.variant"
    :disabled="props.disabled"
    :readonly="props.readonly"
    :required="props.required"
    :description="props.description"
    :orientation="props.orientation"
    :custom-props="props.customProps"
    :error-message="props.errorMessage"
    :hide-error-message="props.hideErrorMessage"
  >
    <template #legend v-if="hasLegend">
      <slot name="legend">{{ props.label }}</slot>
    </template>

    <template #description v-if="showDescription">
      <slot name="description">{{ props.description }}</slot>
    </template>

    <template #errorMessage v-if="showError">
      <slot name="errorMessage">{{ props.errorMessage }}</slot>
    </template>

    <Checkbox
      :size="props.size"
      :color="props.color"
      :error="props.error"
      :hide-error-message="true"
      :class="props.classes?.option"
      :model-value="allEnabledSelected"
      :indeterminate="partiallySelected"
      v-if="!isUndefined(props.selectAll)"
      :custom-props="selectAllCustomProps"
      @update:model-value="handleSelectAll"
      :disabled="props.disabled || enabledOptions.length === 0"
    >
      <template #start-label>{{ props.selectAll }}</template>
    </Checkbox>

    <slot />
  </ControlGroupFrame>
</template>
