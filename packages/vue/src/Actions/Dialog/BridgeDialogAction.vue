<script setup lang="ts">
// ** External Imports
import { computed } from "vue";

// ** Core Imports
import type { LinkColor } from "@bridge-ui/core/Tokens";

// ** Local Imports
import type { BridgeDialogActionProps } from "@/Actions/Dialog/bridgeDialog.types";
import { Button } from "@/Components/Button";
import { Link } from "@/Components/Link";
import { mergeNestedComponentProps } from "@/Utils";

const props = withDefaults(defineProps<BridgeDialogActionProps>(), {
  closing: false,
  loading: false,
  disabled: false,
});

const emit = defineEmits<{
  run: [];
}>();

const buttonColor = computed(() => {
  return props.role === "accept" ? props.acceptColor : "secondary";
});

const linkColor = computed(() => {
  return buttonColor.value as keyof LinkColor;
});

const linkProps = computed(() => {
  if (!props.action.link) {
    return {};
  }

  const { onClick: _onClick, ...rest } = props.action.link;

  return rest;
});

const linkDisabled = computed(() => {
  return props.loading || props.disabled || props.action.link?.disabled;
});

const linkBind = computed(() => {
  const bind = mergeNestedComponentProps(linkProps.value, {
    classes: { root: props.action.className },
  });

  return { ...bind, disabled: linkDisabled.value };
});

const buttonBind = computed(() => {
  const bind = mergeNestedComponentProps(props.action.button, {
    classes: { root: props.action.className },
  });

  return {
    ...bind,
    loading: props.loading || props.action.button?.loading,
    disabled: props.disabled || props.action.button?.disabled,
  };
});

function onRun() {
  if (!props.closing) {
    emit("run");
  }
}

function onLinkClick(event: PointerEvent) {
  event.preventDefault();

  if (props.closing || linkDisabled.value) {
    return;
  }

  props.action.link?.onClick?.(event);
  onRun();
}
</script>

<template>
  <Link
    size="sm"
    underline="hover"
    :color="linkColor"
    v-bind="linkBind"
    v-if="action.link"
    v-on:click="onLinkClick"
  >
    {{ action.label }}
  </Link>

  <Button
    v-else
    size="sm"
    v-on:click="onRun"
    :color="buttonColor"
    :variant="action.solid ? 'outline' : 'flat'"
    v-bind="buttonBind"
  >
    {{ action.label }}
  </Button>
</template>
