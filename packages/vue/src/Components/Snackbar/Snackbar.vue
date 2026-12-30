<script setup lang="ts">
// ** External Imports
import { computed, useSlots } from "vue";

// ** Core Imports
import { cn } from "@bridge-ui/core/Utils";

// ** Local Imports
import { useResolveMessage } from "@/Adapters/I18n";
import { Icon } from "@/Components/Icon";
import { useSnackbar } from "@/Components/Snackbar/composables/useSnackbar";
import type {
  SnackbarEmits,
  SnackbarOwnProps,
  SnackbarSlots,
} from "@/Components/Snackbar/snackbar.types";
import { Spinner } from "@/Components/Spinner";
import { Text } from "@/Components/Text";

defineSlots<SnackbarSlots>();

const slots = useSlots();

const emit = defineEmits<SnackbarEmits>();

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<SnackbarOwnProps>(), {
  duration: 5000,
  teleportTo: "body",
  closeButton: undefined,
  progressbar: undefined,
  swipeToClose: undefined,
  position: "bottom-center",
});

const resolveMessage = useResolveMessage();

const model = defineModel<boolean>({ default: false });

const {
  merged,
  rendered,
  iconBind,
  panelBind,
  titleBind,
  isPortaled,
  portalBind,
  contentBind,
  setPanelRef,
  showProgress,
  progressBind,
  resolvedIcon,
  requestClose,
  descriptionBind,
} = useSnackbar(
  props,
  {
    rounded: "xl",
    duration: 5000,
    color: "primary",
    padding: "medium",
    closeButton: true,
    progressbar: true,
    teleportTo: "body",
    swipeToClose: true,
    transition: "slide",
    position: "bottom-center",
  },
  {
    show: model,
    stackId: props.stackId,
    onClose: () => emit("close"),
    onLeaveComplete: () => emit("leave-complete"),
    onShowChange: (show) => emit("show-change", show),
  },
);

const hasIcon = computed(() => {
  return Boolean(
    slots.icon ||
    resolvedIcon.value ||
    merged.value.img ||
    merged.value.loading,
  );
});

const hasTitle = computed(() => {
  return Boolean(slots.title || merged.value.title);
});

const hasDescription = computed(() => {
  return Boolean(slots.description || merged.value.description);
});

const hasRight = computed(() => {
  return Boolean(slots.right);
});

const teleportTarget = computed(() => {
  if (merged.value.teleportTo === false) {
    return "body";
  }

  return merged.value.teleportTo;
});
</script>

<template>
  <Teleport :to="teleportTarget" v-if="rendered && isPortaled">
    <div v-bind="portalBind">
      <div class="w-full max-w-sm pointer-events-auto">
        <div
          :ref="setPanelRef"
          v-bind="panelBind"
          :class="cn(panelBind.class, { flex: hasRight })"
        >
          <div v-bind="contentBind(hasRight)">
            <div
              :class="{
                'w-full flex': hasRight,
                'flex items-start': !hasRight && !slots.trailing,
                'flex items-center': !hasRight && Boolean(slots.trailing),
              }"
            >
              <div
                v-if="hasIcon"
                class="shrink-0"
                :class="{
                  'pt-0.5': Boolean(merged.img) && !merged.loading,
                  flex: Boolean(merged.loading),
                  'w-6':
                    Boolean(slots.icon) ||
                    Boolean(merged.loading) ||
                    (!merged.img && Boolean(resolvedIcon)),
                }"
              >
                <slot name="icon" />

                <Spinner
                  size="sm"
                  aria-hidden="true"
                  :color="merged.color"
                  v-if="!slots.icon && merged.loading"
                />

                <img
                  alt=""
                  :src="merged.img"
                  class="w-10 h-10 rounded-full object-cover"
                  v-if="!slots.icon && !merged.loading && merged.img"
                />

                <Icon
                  v-bind="iconBind"
                  :icon="resolvedIcon"
                  v-if="
                    !slots.icon &&
                    !merged.loading &&
                    !merged.img &&
                    resolvedIcon
                  "
                />
              </div>

              <div class="w-0 flex-1 pt-0.5" :class="{ 'ml-3': hasIcon }">
                <Text color="inherit" v-if="hasTitle" v-bind="titleBind">
                  <slot name="title">{{ merged.title }}</slot>
                </Text>

                <Text
                  color="inherit"
                  v-if="hasDescription"
                  v-bind="descriptionBind"
                >
                  <slot name="description">{{ merged.description }}</slot>
                </Text>

                <slot />
              </div>

              <div class="flex items-center ml-4 shrink-0">
                <slot name="trailing" />

                <button
                  type="button"
                  v-on:click="requestClose"
                  v-if="merged.closeButton !== false"
                  :aria-label="resolveMessage('Close')"
                  class="cursor-pointer inline-flex rounded-md text-dark-400 hover:text-dark-500 focus:outline-hidden"
                >
                  <Icon size="lg" icon="clear" />
                </button>
              </div>
            </div>

            <div
              v-if="slots.actions"
              class="flex mt-3 gap-x-3"
              :class="merged.classes?.actions"
            >
              <slot name="actions" />
            </div>
          </div>

          <slot name="right" />

          <div v-if="showProgress" v-bind="progressBind" />
        </div>
      </div>
    </div>
  </Teleport>

  <div
    :ref="setPanelRef"
    v-bind="panelBind"
    v-else-if="rendered"
    :class="cn(panelBind.class, { flex: hasRight })"
  >
    <div v-bind="contentBind(hasRight)">
      <div
        :class="{
          'w-full flex': hasRight,
          'flex items-start': !hasRight && !slots.trailing,
          'flex items-center': !hasRight && Boolean(slots.trailing),
        }"
      >
        <div
          v-if="hasIcon"
          class="shrink-0"
          :class="{
            'pt-0.5': Boolean(merged.img) && !merged.loading,
            flex: Boolean(merged.loading),
            'w-6':
              Boolean(slots.icon) ||
              Boolean(merged.loading) ||
              (!merged.img && Boolean(resolvedIcon)),
          }"
        >
          <slot name="icon" />

          <Spinner
            size="sm"
            aria-hidden="true"
            :color="merged.color"
            v-if="!slots.icon && merged.loading"
          />

          <img
            alt=""
            :src="merged.img"
            class="w-10 h-10 rounded-full object-cover"
            v-if="!slots.icon && !merged.loading && merged.img"
          />

          <Icon
            v-bind="iconBind"
            :icon="resolvedIcon"
            v-if="!slots.icon && !merged.loading && !merged.img && resolvedIcon"
          />
        </div>

        <div class="w-0 flex-1 pt-0.5" :class="{ 'ml-3': hasIcon }">
          <Text color="inherit" v-if="hasTitle" v-bind="titleBind">
            <slot name="title">{{ merged.title }}</slot>
          </Text>

          <Text color="inherit" v-if="hasDescription" v-bind="descriptionBind">
            <slot name="description">{{ merged.description }}</slot>
          </Text>

          <slot />
        </div>

        <div class="flex items-center ml-4 shrink-0">
          <slot name="trailing" />

          <button
            type="button"
            v-on:click="requestClose"
            v-if="merged.closeButton !== false"
            :aria-label="resolveMessage('Close')"
            class="cursor-pointer inline-flex rounded-md text-dark-400 hover:text-dark-500 focus:outline-hidden"
          >
            <Icon size="lg" icon="clear" />
          </button>
        </div>
      </div>

      <div
        v-if="slots.actions"
        class="flex mt-3 gap-x-3"
        :class="merged.classes?.actions"
      >
        <slot name="actions" />
      </div>
    </div>

    <slot name="right" />

    <div v-if="showProgress" v-bind="progressBind" />
  </div>
</template>
