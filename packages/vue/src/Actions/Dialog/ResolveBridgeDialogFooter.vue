<script setup lang="ts">
// ** Local Imports
import BridgeDialogAction from "@/Actions/Dialog/BridgeDialogAction.vue";
import type { ResolveBridgeDialogFooterOptions } from "@/Actions/Dialog/bridgeDialog.types";

const props = defineProps<ResolveBridgeDialogFooterOptions>();
</script>

<template>
  <div
    class="flex justify-end gap-2"
    v-if="props.actions?.accept || props.actions?.reject"
  >
    <BridgeDialogAction
      role="reject"
      :closing="props.closing"
      :action="props.actions.reject"
      :accept-color="props.acceptColor"
      v-if="props.actions?.reject?.label"
      v-on:run="() => props.run('reject')"
      :loading="props.pending === 'reject'"
      :disabled="props.pending === 'accept'"
    />

    <BridgeDialogAction
      role="accept"
      :closing="props.closing"
      :action="props.actions.accept"
      :accept-color="props.acceptColor"
      v-if="props.actions?.accept?.label"
      v-on:run="() => props.run('accept')"
      :loading="props.pending === 'accept'"
      :disabled="props.pending === 'reject'"
    />
  </div>
</template>
