<script setup lang="ts">
// ** External Imports
import { computed } from "vue";

// ** Core Imports
import {
  completeLayerHide,
  invokeLayerDismiss,
  mergeLayerShellProps,
} from "@bridge-ui/core/Layer";
import type { ButtonColor } from "@bridge-ui/core/Tokens";

// ** Local Imports
import ResolveBridgeDialogFooter from "@/Actions/Dialog/ResolveBridgeDialogFooter.vue";
import type { BridgeDialogItemProps } from "@/Actions/Dialog/bridgeDialog.types";
import { Card } from "@/Components/Card";
import { Modal } from "@/Components/Modal";

const props = defineProps<BridgeDialogItemProps>();

const acceptColor = computed(() => {
  return (props.entry.props.color ?? "primary") as keyof ButtonColor;
});

const titleId = computed(() => {
  return (
    props.entry.props.card?.customProps?.title?.id ?? `${props.entry.id}-title`
  );
});

const descriptionId = computed(() => {
  return `${props.entry.id}-description`;
});

const cardCustomProps = computed(() => {
  const customProps = props.entry.props.card?.customProps;

  return {
    ...customProps,
    title: { ...customProps?.title, id: titleId.value },
  };
});

// The dialog is named by its title and described by its description, and
// takes the focus. Options passed by the app win.
const modalProps = computed(() => {
  return {
    autoFocus: true,
    ariaLabelledBy: titleId.value,
    ariaDescribedBy: props.entry.props.description
      ? descriptionId.value
      : undefined,
    ...mergeLayerShellProps(props.hostModal, props.entry.modal),
  };
});

const dismissFromModal = () => {
  invokeLayerDismiss(props.api.entries.value, props.entry.id);
};

const dismissFromAction = () => {
  props.api.close(props.entry.id);
};
</script>

<template>
  <Modal
    v-bind="modalProps"
    :stack-id="entry.id"
    :model-value="entry.show"
    v-on:close="dismissFromModal"
    v-on:update:model-value="api.syncShow(entry.id, $event)"
    v-on:show-change="
      (show) =>
        completeLayerHide(api.entries.value, entry.id, show, api.removeEntry)
    "
  >
    <Card
      :title="entry.props.title"
      v-bind="entry.props.card"
      :custom-props="cardCustomProps"
    >
      <p
        :id="descriptionId"
        v-if="entry.props.description"
        class="text-sm text-dark-500 dark:text-dark-400"
      >
        {{ entry.props.description }}
      </p>

      <template
        #footer
        v-if="entry.props.actions?.accept || entry.props.actions?.reject"
      >
        <ResolveBridgeDialogFooter
          :accept-color="acceptColor"
          :dismiss="dismissFromAction"
          :actions="entry.props.actions"
        />
      </template>
    </Card>
  </Modal>
</template>
