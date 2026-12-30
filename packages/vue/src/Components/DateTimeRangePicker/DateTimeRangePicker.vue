<script setup lang="ts">
// ** External Imports
import { ref } from "vue";

// ** Core Imports
import type { DateRangeValue } from "@bridge-ui/core/Domain";

// ** Local Imports
import { ActionFooter } from "@/Components/ActionFooter";
import CalendarRange from "@/Components/CalendarRange/CalendarRange.vue";
import { useDateTimeRangePicker } from "@/Components/DateTimeRangePicker/composables/useDateTimeRangePicker";
import type {
  DateTimeRangePickerEmits,
  DateTimeRangePickerOwnProps,
  DateTimeRangePickerSlots,
} from "@/Components/DateTimeRangePicker/dateTimeRangePicker.types";
import {
  TIME_PANEL_COLUMN_WIDTH_CLASS,
  TimePanel,
} from "@/Components/TimePanel";
import { useOptionalModel } from "@/Utils";

defineOptions({ inheritAttrs: false });

defineSlots<DateTimeRangePickerSlots>();

const model = defineModel<null | DateRangeValue>();

const emit = defineEmits<DateTimeRangePickerEmits>();

const props = withDefaults(defineProps<DateTimeRangePickerOwnProps>(), {
  ampm: undefined,
  fill: undefined,
  error: undefined,
  hideYears: undefined,
  showFooter: undefined,
  hideMonths: undefined,
  showSeconds: undefined,
  hideWeekdays: undefined,
  hideOutsideDays: undefined,
});

const uncontrolledValue = ref<null | DateRangeValue>(
  props.defaultValue ?? null,
);

const value = useOptionalModel(model, uncontrolledValue);

const {
  merged,
  rootBind,
  timeBind,
  footerBind,
  showFooter,
  handleApply,
  contentBind,
  displayValue,
  handleCancel,
  calendarBind,
  timeFillBind,
  endTimeValue,
  timeSizerBind,
  startTimeValue,
  applyButtonProps,
  cancelButtonProps,
  handleCalendarChange,
  handleEndPanelChange,
  timePanelCustomProps,
  handleStartPanelChange,
} = useDateTimeRangePicker(
  props,
  {
    ampm: false,
    interval: 1,
    rounded: "md",
    startOfWeek: 0,
    color: "primary",
    showSeconds: false,
    orientation: "horizontal",
  },
  value,
  emit,
);
</script>

<template>
  <div v-bind="rootBind">
    <div :class="contentBind">
      <div :class="calendarBind">
        <CalendarRange
          wheel-navigation
          :fill="merged.fill"
          :color="merged.color"
          :error="merged.error"
          :rounded="merged.rounded"
          :max-date="merged.maxDate"
          :min-date="merged.minDate"
          :disabled="merged.disabled"
          :model-value="displayValue"
          :read-only="merged.readOnly"
          :time-zone="merged.timeZone"
          :hide-years="merged.hideYears"
          :hide-months="merged.hideMonths"
          :orientation="merged.orientation"
          v-on:change="handleCalendarChange"
          :start-of-week="merged.startOfWeek"
          :disable-dates="merged.disableDates"
          :hide-weekdays="merged.hideWeekdays"
          :disable-years="merged.disableYears"
          :disable-months="merged.disableMonths"
          :hide-outside-days="merged.hideOutsideDays"
        >
          <template #day="cell">
            <slot name="day" v-bind="cell">{{ cell.label }}</slot>
          </template>

          <template #startAside>
            <div :class="timeBind">
              <div aria-hidden="true" :class="timeSizerBind">
                <div :class="TIME_PANEL_COLUMN_WIDTH_CLASS" />
                <div :class="TIME_PANEL_COLUMN_WIDTH_CLASS" />
                <div
                  v-if="merged.showSeconds"
                  :class="TIME_PANEL_COLUMN_WIDTH_CLASS"
                />
                <div
                  v-if="merged.ampm"
                  :class="TIME_PANEL_COLUMN_WIDTH_CLASS"
                />
              </div>

              <div :class="timeFillBind">
                <TimePanel
                  :ampm="merged.ampm"
                  :fill="merged.fill"
                  :color="merged.color"
                  :error="merged.error"
                  :rounded="merged.rounded"
                  :max-time="merged.maxTime"
                  :min-time="merged.minTime"
                  :disabled="merged.disabled"
                  :interval="merged.interval"
                  :read-only="merged.readOnly"
                  :time-zone="merged.timeZone"
                  :model-value="startTimeValue"
                  :show-seconds="merged.showSeconds"
                  v-on:change="handleStartPanelChange"
                  :disable-times="merged.disableTimes"
                  :custom-props="timePanelCustomProps"
                />
              </div>
            </div>
          </template>

          <template #endAside>
            <div :class="timeBind">
              <div aria-hidden="true" :class="timeSizerBind">
                <div :class="TIME_PANEL_COLUMN_WIDTH_CLASS" />
                <div :class="TIME_PANEL_COLUMN_WIDTH_CLASS" />
                <div
                  v-if="merged.showSeconds"
                  :class="TIME_PANEL_COLUMN_WIDTH_CLASS"
                />
                <div
                  v-if="merged.ampm"
                  :class="TIME_PANEL_COLUMN_WIDTH_CLASS"
                />
              </div>

              <div :class="timeFillBind">
                <TimePanel
                  :ampm="merged.ampm"
                  :fill="merged.fill"
                  :color="merged.color"
                  :error="merged.error"
                  :rounded="merged.rounded"
                  :max-time="merged.maxTime"
                  :min-time="merged.minTime"
                  :disabled="merged.disabled"
                  :interval="merged.interval"
                  :model-value="endTimeValue"
                  :read-only="merged.readOnly"
                  :time-zone="merged.timeZone"
                  :show-seconds="merged.showSeconds"
                  v-on:change="handleEndPanelChange"
                  :disable-times="merged.disableTimes"
                  :custom-props="timePanelCustomProps"
                />
              </div>
            </div>
          </template>
        </CalendarRange>
      </div>
    </div>

    <div v-if="showFooter" v-bind="footerBind">
      <slot name="footer" :apply="handleApply" :cancel="handleCancel">
        <ActionFooter
          :color="merged.color"
          v-on:apply="handleApply"
          v-on:cancel="handleCancel"
          :custom-props="{
            applyButton: applyButtonProps,
            cancelButton: cancelButtonProps,
          }"
        />
      </slot>
    </div>
  </div>
</template>
