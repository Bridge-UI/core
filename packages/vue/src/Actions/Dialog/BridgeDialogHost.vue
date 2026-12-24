<script setup lang="ts">
// ** External Imports
import { computed, inject, onBeforeUnmount, provide } from "vue";

// ** Local Imports
import {
  dialogActionHosts,
  registerActionHost,
} from "@/Actions/actionHostRegistry";
import type { BridgeDialogHostProps } from "@/Actions/Dialog/bridgeDialog.types";
import { BRIDGE_DIALOG_INJECTION_KEY } from "@/Actions/Dialog/bridgeDialogInjectionKey";
import BridgeDialogItem from "@/Actions/Dialog/BridgeDialogItem.vue";
import { createBridgeDialogApi } from "@/Actions/Dialog/createBridgeDialogApi";
import { useResolveMessage } from "@/Adapters/I18n/useI18nAdapter";

const NESTED_HOST_WARNING =
  "[Bridge UI] Nested <BridgeDialogHost /> detected. useDialogAction() will target the nearest host only. Remove the extra host.";

const props = defineProps<BridgeDialogHostProps>();

const parentApi = inject(BRIDGE_DIALOG_INJECTION_KEY, null);

if (parentApi && process.env.NODE_ENV !== "production") {
  console.warn(NESTED_HOST_WARNING);
}

const api = createBridgeDialogApi(useResolveMessage());

registerActionHost(dialogActionHosts, api);

const dialogEntries = computed(() => {
  return api.entries.value;
});

provide(BRIDGE_DIALOG_INJECTION_KEY, api);

// Settles the pending `confirm()` and `alert()` when the host unmounts.
onBeforeUnmount(() => {
  api.settlePending();
});
</script>

<template>
  <slot />

  <BridgeDialogItem
    :api="api"
    :entry="entry"
    :key="entry.id"
    :host-modal="props.modal"
    v-for="entry in dialogEntries"
  />
</template>
