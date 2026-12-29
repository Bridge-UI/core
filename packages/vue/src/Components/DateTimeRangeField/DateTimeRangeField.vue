<script setup lang="ts">
// ** External Imports
import { ref } from "vue";

// ** Core Imports
import type { DateRangeValue } from "@bridge-ui/core/Domain";

// ** Local Imports
import { useResolveMessage } from "@/Adapters/I18n";
import { useDateTimeRangeField } from "@/Components/DateTimeRangeField/composables/useDateTimeRangeField";
import type {
  DateTimeRangeFieldEmits,
  DateTimeRangeFieldOwnProps,
  DateTimeRangeFieldSlots,
} from "@/Components/DateTimeRangeField/dateTimeRangeField.types";
import { DateTimeRangePicker } from "@/Components/DateTimeRangePicker";
import { FieldOverlay } from "@/Components/FieldOverlay";
import {
  FORM_FIELD_CHROME_SLOT_NAMES,
  FormField,
} from "@/Components/FormField";
import { Icon } from "@/Components/Icon";
import { presentSlotNames, useOptionalModel } from "@/Utils";

defineSlots<DateTimeRangeFieldSlots>();

defineOptions({ inheritAttrs: false });

const resolveMessage = useResolveMessage();

const model = defineModel<null | DateRangeValue>();

const emit = defineEmits<DateTimeRangeFieldEmits>();

const props = withDefaults(defineProps<DateTimeRangeFieldOwnProps>(), {
  fill: undefined,
  ampm: undefined,
  clearable: false,
  editable: undefined,
  hideYears: undefined,
  showFooter: undefined,
  hideMonths: undefined,
  showSeconds: undefined,
  hideWeekdays: undefined,
  showErrorIcon: undefined,
  hideOutsideDays: undefined,
  hideErrorMessage: undefined,
  showDescriptionOnError: undefined,
});

const uncontrolledValue = ref<null | DateRangeValue>(
  props.defaultValue ?? null,
);

const value = useOptionalModel(model, uncontrolledValue);

const {
  open,
  fill,
  overlay,
  formField,
  inputBind,
  clearBind,
  clearValue,
  modelValue,
  showFooter,
  orientation,
  pickerClass,
  dateTimeOnly,
  clearIconSize,
  showClearIcon,
  handleOpenChange,
  handlePickerChange,
  handlePickerCancel,
  overlayCustomProps,
  dateTimeRangePickerCustomProps,
} = useDateTimeRangeField(props, value, emit);
</script>

<template>
  <FormField :field="formField">
    <template
      #[name]="slotData"
      v-for="name in presentSlotNames(FORM_FIELD_CHROME_SLOT_NAMES, $slots)"
    >
      <slot :name="name" v-bind="slotData || {}" />
    </template>

    <div class="flex min-w-0 flex-1 items-center gap-1">
      <input v-bind="inputBind" />

      <span
        v-bind="clearBind"
        v-if="showClearIcon"
        v-on:click="clearValue"
        :aria-label="resolveMessage('Clear')"
        v-on:keydown.enter.prevent="clearValue"
        v-on:keydown.space.prevent="clearValue"
      >
        <Icon
          icon="clear"
          :size="clearIconSize"
          v-bind="props.customProps?.clearIcon"
        />
      </span>
    </div>
  </FormField>

  <FieldOverlay
    :overlay="overlay"
    :model-value="open"
    :custom-props="overlayCustomProps"
    v-on:update:model-value="handleOpenChange"
  >
    <DateTimeRangePicker
      :fill="fill"
      :class="pickerClass"
      :model-value="modelValue"
      :show-footer="showFooter"
      :orientation="orientation"
      :read-only="props.readonly"
      :max-date="dateTimeOnly.maxDate"
      :min-date="dateTimeOnly.minDate"
      :max-time="dateTimeOnly.maxTime"
      :min-time="dateTimeOnly.minTime"
      v-on:change="handlePickerChange"
      v-on:cancel="handlePickerCancel"
      :interval="dateTimeOnly.interval"
      :ampm="dateTimeOnly.ampm ?? false"
      :time-zone="dateTimeOnly.timeZone"
      :hide-years="dateTimeOnly.hideYears"
      :error="formField.invalidated.value"
      :color="formField.merged.value.color"
      :hide-months="dateTimeOnly.hideMonths"
      :disabled="formField.isDisabled.value"
      :start-of-week="dateTimeOnly.startOfWeek"
      :rounded="formField.merged.value.rounded"
      :disable-dates="dateTimeOnly.disableDates"
      :hide-weekdays="dateTimeOnly.hideWeekdays"
      :disable-times="dateTimeOnly.disableTimes"
      :disable-years="dateTimeOnly.disableYears"
      :disable-months="dateTimeOnly.disableMonths"
      :custom-props="dateTimeRangePickerCustomProps"
      :show-seconds="dateTimeOnly.showSeconds ?? false"
      :hide-outside-days="dateTimeOnly.hideOutsideDays"
    >
      <template #day="cell">
        <slot name="day" v-bind="cell">{{ cell.label }}</slot>
      </template>

      <template #footer="footer" v-if="$slots.footer">
        <slot name="footer" v-bind="footer" />
      </template>
    </DateTimeRangePicker>
  </FieldOverlay>
</template>
