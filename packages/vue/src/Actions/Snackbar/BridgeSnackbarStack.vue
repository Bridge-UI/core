<script setup lang="ts">
// ** Local Imports
import type { BridgeSnackbarStackProps } from "@/Actions/Snackbar/bridgeSnackbar.types";
import BridgeSnackbarItem from "@/Actions/Snackbar/BridgeSnackbarItem.vue";
import { useSnackbarStack } from "@/Actions/Snackbar/useSnackbarStack";

const props = defineProps<BridgeSnackbarStackProps>();

const {
  itemBind,
  stackBind,
  setItemRef,
  stackState,
  panelHeight,
  setStackRef,
  orderedEntries,
} = useSnackbarStack(props);
</script>

<template>
  <div :ref="setStackRef" v-bind="stackBind">
    <div
      :key="entry.id"
      v-bind="itemBind(entry.id)"
      v-for="entry in orderedEntries"
      :ref="(element) => setItemRef(entry.id, element)"
    >
      <BridgeSnackbarItem
        :api="api"
        :entry="entry"
        :stack-state="stackState"
        :host-snackbar="hostSnackbar"
        :panel-height="panelHeight(entry.id)"
      />
    </div>
  </div>
</template>
