<script setup lang="ts">
// ** External Imports
import { computed, ref, watch } from "vue";

// ** Core Imports
import {
  completeLayerHide,
  invokeLayerDismiss,
  mergeLayerShellProps,
  runDialogAction,
} from "@bridge-ui/core/Layer";
import { restoreLostFocus } from "@bridge-ui/core/Runtime";
import type { ButtonColor } from "@bridge-ui/core/Tokens";

// ** Local Imports
import ResolveBridgeDialogFooter from "@/Actions/Dialog/ResolveBridgeDialogFooter.vue";
import type {
  BridgeDialogItemProps,
  DialogActionRole,
} from "@/Actions/Dialog/bridgeDialog.types";
import { Card } from "@/Components/Card";
import { Modal } from "@/Components/Modal";

const props = defineProps<BridgeDialogItemProps>();

const pending = ref<null | DialogActionRole>(null);

/**
 * What had the focus when the action started: its button is disabled while it
 * runs, and loses it.
 */
let focused: null | Element = null;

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
// takes the focus. Options passed by the app win. A running action blocks
// Escape and the overlay.
const modalProps = computed(() => {
  const role = props.entry.props.role;
  const shell = mergeLayerShellProps(props.hostModal, props.entry.modal);

  return {
    autoFocus: true,
    ariaLabelledBy: titleId.value,
    ariaDescribedBy: props.entry.props.description
      ? descriptionId.value
      : undefined,
    ...shell,
    persistent: pending.value !== null || shell.persistent,
    customProps: role
      ? {
          ...shell.customProps,
          panel: { role, ...shell.customProps?.panel },
        }
      : shell.customProps,
  };
});

const dismissFromModal = () => {
  invokeLayerDismiss(props.api.entries.value, props.entry.id);
};

watch(
  pending,
  (value) => {
    if (value !== null) {
      return;
    }

    if (props.entry.show) {
      restoreLostFocus(focused);
    }

    focused = null;
  },
  { flush: "post" },
);

function run(role: DialogActionRole) {
  if (pending.value !== null) {
    return;
  }

  runDialogAction(props.entry.props.actions?.[role]?.onClick, {
    close: () => {
      props.api.close(props.entry.id);
    },
    setPending: (isPending) => {
      if (isPending) {
        focused = document.activeElement;
      }

      pending.value = isPending ? role : null;
    },
  });
}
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
          :run="run"
          :pending="pending"
          :closing="!entry.show"
          :accept-color="acceptColor"
          :actions="entry.props.actions"
        />
      </template>
    </Card>
  </Modal>
</template>
