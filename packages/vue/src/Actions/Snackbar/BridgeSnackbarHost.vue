<script setup lang="ts">
// ** External Imports
import { get } from "es-toolkit/compat";
import { computed, inject, provide } from "vue";

// ** Core Imports
import { groupSnackbarsByPosition } from "@bridge-ui/core/Layer";
import { snackbarPositionProps } from "@bridge-ui/core/Tokens";
import { cn, mergeBridgeUILayeredClasses } from "@bridge-ui/core/Utils";

// ** Local Imports
import {
  registerActionHost,
  snackbarActionHosts,
} from "@/Actions/actionHostRegistry";
import type { BridgeSnackbarHostProps } from "@/Actions/Snackbar/bridgeSnackbar.types";
import { BRIDGE_SNACKBAR_INJECTION_KEY } from "@/Actions/Snackbar/bridgeSnackbarInjectionKey";
import BridgeSnackbarStack from "@/Actions/Snackbar/BridgeSnackbarStack.vue";
import { createBridgeSnackbarApi } from "@/Actions/Snackbar/createBridgeSnackbarApi";
import { useBridgeUI } from "@/Provider/useBridgeUI";

const NESTED_HOST_WARNING =
  "[Bridge UI] Nested <BridgeSnackbarHost /> detected. useSnackbarAction() will target the nearest host only. Remove the extra host.";

const props = withDefaults(defineProps<BridgeSnackbarHostProps>(), {
  stacked: true,
  teleportTo: "body",
});

const parentApi = inject(BRIDGE_SNACKBAR_INJECTION_KEY, null);

if (parentApi && process.env.NODE_ENV !== "production") {
  console.warn(NESTED_HOST_WARNING);
}

const api = createBridgeSnackbarApi({
  max: props.max,
  timeout: props.timeout,
});

registerActionHost(snackbarActionHosts, api);

const bridge = useBridgeUI();

provide(BRIDGE_SNACKBAR_INJECTION_KEY, api);

const snackbarEntry = computed(() => {
  return bridge?.components.value.Snackbar;
});

const resolvedPosition = computed(() => {
  return (
    props.position ??
    props.snackbar?.position ??
    snackbarEntry.value?.defaultProps?.position ??
    "bottom-center"
  );
});

const positionClasses = computed(() => {
  return mergeBridgeUILayeredClasses(
    snackbarPositionProps,
    snackbarEntry.value?.tokens?.position,
  );
});

const positionGroups = computed(() => {
  return groupSnackbarsByPosition(api.entries.value, resolvedPosition.value);
});

const teleportDisabled = computed(() => {
  return props.teleportTo === false;
});

const teleportTarget = computed(() => {
  if (props.teleportTo === false) {
    return "body";
  }

  return props.teleportTo;
});
</script>

<template>
  <slot />

  <Teleport :to="teleportTarget" :disabled="teleportDisabled">
    <div
      data-snackbar-host
      :key="group.position"
      v-for="group in positionGroups"
      :class="
        cn({
          'fixed inset-0 z-40 flex pointer-events-none px-4 py-6 sm:p-5 sm:pt-4': true,
          [get(positionClasses, group.position) ?? '']: true,
        })
      "
    >
      <BridgeSnackbarStack
        :api="api"
        :stacked="props.stacked"
        :entries="group.entries"
        :position="group.position"
        :host-snackbar="props.snackbar"
      />
    </div>
  </Teleport>
</template>
