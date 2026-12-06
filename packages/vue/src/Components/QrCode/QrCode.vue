<script setup lang="ts">
// ** Local Imports
import { Button } from "@/Components/Button";
import { useQrCode } from "@/Components/QrCode/composables/useQrCode";
import type {
  QrCodeEmits,
  QrCodeOwnProps,
  QrCodeSlots,
} from "@/Components/QrCode/qrCode.types";
import { Skeleton } from "@/Components/Skeleton";
import { hasNamedSlot } from "@/Utils";

defineSlots<QrCodeSlots>();

const emit = defineEmits<QrCodeEmits>();

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<QrCodeOwnProps>(), {
  bordered: undefined,
});

const {
  slots,
  hasIcon,
  svgBind,
  rootBind,
  codeBind,
  pathBind,
  iconBind,
  isLoading,
  isExpired,
  showRefresh,
  overlayBind,
  skeletonBind,
  handleRefresh,
  expiredMessage,
  refreshButtonBind,
} = useQrCode(
  props,
  {
    size: 160,
    rounded: "xl",
    color: "#000",
    bordered: true,
    errorLevel: "M",
    status: "active",
    background: "#fff",
  },
  emit,
);
</script>

<template>
  <div v-bind="rootBind">
    <div v-bind="codeBind">
      <template v-if="isLoading">
        <slot name="loading" v-if="hasNamedSlot(slots, 'loading')" />

        <Skeleton v-else v-bind="skeletonBind" />
      </template>

      <template v-else>
        <svg v-bind="svgBind">
          <path v-bind="pathBind" />
        </svg>

        <img v-if="hasIcon" v-bind="iconBind" />
      </template>
    </div>

    <div v-bind="overlayBind">
      <template v-if="isExpired">
        <slot name="expired" v-if="hasNamedSlot(slots, 'expired')" />

        <template v-else>
          <span>{{ expiredMessage }}</span>

          <Button
            v-if="showRefresh"
            v-on:click="handleRefresh"
            v-bind="refreshButtonBind"
          />
        </template>
      </template>
    </div>
  </div>
</template>
