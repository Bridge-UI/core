<script setup lang="ts">
// ** External Imports
import clsx from "clsx";
import { isUndefined } from "es-toolkit/compat";
import { inject, useAttrs } from "vue";

// ** Core Imports
import { cn } from "@bridge-ui/core/Utils";

// ** Local Imports
import { useControlGroupToggle } from "@/Components/ControlGroup/composables/useControlGroupToggle";
import {
  getControlGroupOptionClass,
  mergeControlGroupOptionProps,
} from "@/Components/ControlGroup/controlGroup.utils";
import { SWITCH_GROUP_INJECTION_KEY } from "@/Components/ControlGroup/controlGroupInjectionKey";
import {
  FORM_CONTROL_CHROME_SLOT_NAMES,
  FormControl,
} from "@/Components/FormControl";
import { useSwitch } from "@/Components/Switch/composables/useSwitch";
import type {
  SwitchOwnProps,
  SwitchSlots,
} from "@/Components/Switch/switch.types";
import { presentSlotNames } from "@/Utils";

const attrs = useAttrs();
const group = inject(SWITCH_GROUP_INJECTION_KEY, null);

defineSlots<SwitchSlots>();

defineOptions({ inheritAttrs: false });

const props = defineProps<SwitchOwnProps>();

const model = defineModel<boolean | undefined>({ default: undefined });

const { checked, onChange, groupValue } = useControlGroupToggle(
  group,
  props,
  attrs,
  model,
);

const { fieldBind, inputBind, isChecked, thumbBind, trackBind, formControl } =
  useSwitch(
    () => {
      const switchProps = { ...attrs, ...props };

      if (!group || isUndefined(groupValue.value)) {
        return switchProps;
      }

      const groupCustomProps = group.customProps.value?.option;
      const customProps = {
        ...mergeControlGroupOptionProps(
          groupCustomProps,
          props.customProps,
          group.ariaDescribedBy.value,
        ),
        row: {
          ...groupCustomProps?.row,
          ...props.customProps?.row,
          class: cn({
            "w-full items-center justify-between": true,
            [clsx(groupCustomProps?.row?.class, props.customProps?.row?.class)]:
              true,
          }),
        },
      };

      return {
        ...switchProps,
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
          {
            "border-b border-dark-200 pb-3 last:border-b-0 dark:border-dark-700": true,
            "w-full": true,
          },
          attrs.class,
        ),
      };
    },
    {
      size: "md",
      rounded: "full",
      color: "primary",
    },
    checked,
  );
</script>

<template>
  <FormControl :field="formControl">
    <template
      #[name]="slotData"
      v-for="name in presentSlotNames(FORM_CONTROL_CHROME_SLOT_NAMES, $slots)"
    >
      <slot :name="name" v-bind="slotData || {}" />
    </template>

    <label v-bind="fieldBind">
      <input
        v-bind="inputBind"
        :checked="isChecked"
        v-on:change="onChange"
        v-on:click="formControl.preventReadonlyChange"
      />

      <span v-bind="trackBind" />

      <span v-bind="thumbBind" />
    </label>
  </FormControl>
</template>
