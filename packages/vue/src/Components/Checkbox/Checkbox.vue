<script setup lang="ts">
// ** External Imports
import clsx from "clsx";
import { isNumber, isString } from "es-toolkit";
import { isNull, isUndefined } from "es-toolkit/compat";
import {
  computed,
  inject,
  onBeforeUnmount,
  onMounted,
  ref,
  useAttrs,
  watch,
} from "vue";

// ** Core Imports
import { resolveIconSource } from "@bridge-ui/core/Adapters";
import type { SelectValue } from "@bridge-ui/core/Domain";
import { cn } from "@bridge-ui/core/Utils";

// ** Local Imports
import { useIconAdapter } from "@/Adapters/Icon";
import type {
  CheckboxOwnProps,
  CheckboxSlots,
} from "@/Components/Checkbox/checkbox.types";
import { useCheckbox } from "@/Components/Checkbox/composables/useCheckbox";
import {
  getControlGroupOptionClass,
  mergeControlGroupDescriptionIds,
} from "@/Components/ControlGroup/controlGroup.utils";
import { CHECKBOX_GROUP_INJECTION_KEY } from "@/Components/ControlGroup/controlGroupInjectionKey";
import {
  FORM_CONTROL_CHROME_SLOT_NAMES,
  FormControl,
} from "@/Components/FormControl";
import { presentSlotNames } from "@/Utils";

const attrs = useAttrs();
const group = inject(CHECKBOX_GROUP_INJECTION_KEY, null);

defineSlots<CheckboxSlots>();

defineOptions({ inheritAttrs: false });

const props = defineProps<CheckboxOwnProps>();

const uncontrolledChecked = ref(Boolean(props.defaultChecked));

const model = defineModel<boolean | undefined>({ default: undefined });

const groupValue = computed<undefined | SelectValue>(() => {
  if (isNumber(props.value) || isString(props.value)) {
    return props.value;
  }

  if (isNumber(attrs.value) || isString(attrs.value)) {
    return attrs.value;
  }

  return undefined;
});

const isGrouped = computed(() => {
  return !isNull(group) && !isUndefined(groupValue.value);
});

const checked = computed(() => {
  if (group && !isUndefined(groupValue.value)) {
    return group.isSelected(groupValue.value);
  }

  return model.value ?? uncontrolledChecked.value;
});

let registeredGroupValue: undefined | SelectValue;
let unregisterGroupOption: undefined | (() => void);

function registerGroupOption() {
  const nextGroupValue = groupValue.value;
  const sameValue =
    !isUndefined(nextGroupValue) &&
    !isUndefined(registeredGroupValue) &&
    String(registeredGroupValue) === String(nextGroupValue);

  if (!sameValue) {
    unregisterGroupOption?.();
    unregisterGroupOption = undefined;
    registeredGroupValue = undefined;
  }

  if (group && !isUndefined(nextGroupValue)) {
    if (!unregisterGroupOption) {
      unregisterGroupOption = group.registerOption(
        nextGroupValue,
        Boolean(props.disabled),
      );
    } else {
      group.registerOption(nextGroupValue, Boolean(props.disabled));
    }

    registeredGroupValue = nextGroupValue;
  } else {
    unregisterGroupOption?.();
    unregisterGroupOption = undefined;
    registeredGroupValue = undefined;
  }
}

onMounted(registerGroupOption);

watch([groupValue, () => props.disabled], registerGroupOption);

onBeforeUnmount(() => {
  unregisterGroupOption?.();
});

const iconAdapter = useIconAdapter();

const CheckIcon = computed(() => {
  return resolveIconSource("check", iconAdapter.value);
});

const {
  merged,
  iconBind,
  inputRef,
  fieldBind,
  inputBind,
  isChecked,
  formControl,
  controlBind,
} = useCheckbox(
  () => {
    const checkboxProps = { ...attrs, ...props };

    if (!group || isUndefined(groupValue.value)) {
      return checkboxProps;
    }

    const groupCustomProps = group.customProps.value?.option;
    const customProps = {
      ...groupCustomProps,
      ...props.customProps,
      input: {
        ...groupCustomProps?.input,
        ...props.customProps?.input,
        "aria-describedby": mergeControlGroupDescriptionIds(
          group.ariaDescribedBy.value,
          groupCustomProps?.input?.["aria-describedby"],
          props.customProps?.input?.["aria-describedby"],
        ),
      },
    };

    return {
      ...checkboxProps,
      customProps,
      hideErrorMessage: true,
      name: group.name.value,
      size: props.size ?? group.size.value,
      color: props.color ?? group.color.value,
      error: Boolean(props.error || group.error.value),
      readonly: Boolean(props.readonly || group.readonly.value),
      disabled: group.isOptionDisabled(groupValue.value, props.disabled),
      class: cn(
        getControlGroupOptionClass(
          group.variant.value,
          group.classes.value?.option,
        ),
        attrs.class,
      ),
    };
  },
  {
    size: "md",
    rounded: "sm",
    color: "primary",
  },
  checked,
);

function onChange(event: Event) {
  const target = event.target as HTMLInputElement;

  if (isGrouped.value && group && !isUndefined(groupValue.value)) {
    group.onToggle(groupValue.value, target.checked);
    return;
  }

  model.value = target.checked;
  uncontrolledChecked.value = target.checked;
}
</script>

<template>
  <FormControl :field="formControl">
    <template
      #[name]="slotData"
      v-for="name in presentSlotNames(FORM_CONTROL_CHROME_SLOT_NAMES, $slots)"
    >
      <slot :name="name" v-bind="slotData || {}" />
    </template>

    <label v-bind="fieldBind" :for="formControl.controlId.value">
      <input
        ref="inputRef"
        v-bind="inputBind"
        :checked="isChecked"
        v-on:change="onChange"
        v-on:click="formControl.preventReadonlyChange"
      />

      <span v-bind="controlBind">
        <component
          :is="CheckIcon"
          :stroke-width="3"
          v-if="isChecked && !merged.indeterminate"
          :class="cn({ 'h-[65%] w-[65%]': true, [clsx(iconBind.class)]: true })"
        />

        <span
          v-else-if="merged.indeterminate"
          class="block h-0.5 w-[55%] rounded-full bg-white"
        />
      </span>
    </label>
  </FormControl>
</template>
