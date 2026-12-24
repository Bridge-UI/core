// ** Exports
export {
  createActionHostRegistry,
  resetActionHostRegistriesForTests,
} from "@/Layer/actionHost";
export type { ActionHostRegistry } from "@/Layer/actionHost";
export {
  createDialogPrompts,
  createModalCloseGuard,
  reportLayerError,
  runDialogAction,
} from "@/Layer/dialog";
export type {
  DialogActionRunCallbacks,
  DialogPromptAction,
  DialogPromptBaseOptions,
  DialogPrompts,
  ModalBeforeClose,
  ModalBeforeCloseContext,
  ModalCloseGuard,
  ModalCloseReason,
} from "@/Layer/dialog";
export {
  DRAWER_LEAVE_FALLBACK_MS,
  countDrawerTransitionLayers,
  getDrawerOverlayTransitionClass,
  getDrawerPanelTransitionClass,
  getDrawerSwipeDirection,
  hasDrawerTransition,
  resolveEffectiveDrawerTransition,
} from "@/Layer/drawer";
export {
  completeLayerHide,
  findLayerEntry,
  invokeLayerDismiss,
} from "@/Layer/host";
export {
  claimOpenMenu,
  closeOpenMenu,
  isMenuClickAwayIgnored,
  resetOpenMenuLayersForTests,
} from "@/Layer/menu";
export {
  LAYER_STACK_BASE_Z_INDEX,
  MODAL_LEAVE_FALLBACK_MS,
  SCROLLBAR_COMPENSATION_VAR,
  acquireLayerStackOrder,
  countModalTransitionLayers,
  getFocusedOrigin,
  getLayerFocusTrapGuards,
  getLayerPanelPosition,
  getLayerStackEntry,
  getLayerStackSnapshot,
  getModalOverlayTransitionClass,
  getModalPanelTransitionClass,
  getModalSwipeDirection,
  hasHigherFocusTrap,
  hasModalTransition,
  isFocusInHigherLayer,
  isInsideNestedLayer,
  isLayerStackTop,
  pushLayerStack,
  resetLayerStackForTests,
  resolveEffectiveModalTransition,
  subscribeLayerStack,
  type LayerKind,
  type LayerPanelPosition,
  type LayerStackHandle,
  type LayerStackSnapshotEntry,
} from "@/Layer/modal";
export {
  createLayerId,
  createOpenLayerEntry,
  dismissLayers,
  getLayerCount,
  getLayerIdsOverMax,
  getVisibleLayerIds,
  hideLayer,
  isLayerMounted,
  removeLayer,
  syncLayerShow,
  updateLayer,
  updateLayerMerged,
} from "@/Layer/registry";
export { mergeLayerShellProps } from "@/Layer/shell";
export {
  SNACKBAR_LEAVE_FALLBACK_MS,
  SNACKBAR_STACK_GAP,
  SNACKBAR_STACK_PEEK,
  SNACKBAR_STACK_VISIBLE,
  createSnackbarShortcuts,
  getSnackbarLiveRegion,
  getSnackbarStackLayout,
  getSnackbarTransitionClass,
  groupSnackbarsByPosition,
  hasSnackbarTransition,
  reopenSnackbar,
  resolveEffectiveSnackbarTransition,
  resolveSnackbarPromiseState,
} from "@/Layer/snackbar";
export type {
  SnackbarPauseReason,
  SnackbarPositionGroup,
  SnackbarPromiseState,
  SnackbarPromiseStates,
  SnackbarShortcutBaseOptions,
  SnackbarShortcuts,
  SnackbarStackEntry,
  SnackbarStackItem,
  SnackbarStackLayout,
  SnackbarStackState,
} from "@/Layer/snackbar";
export {
  STACK_EFFECT_COVER_OVERLAY_CLASS,
  STACK_EFFECT_MAX_DEPTH,
  STACK_EFFECT_OFFSET,
  STACK_EFFECT_SCALE_STEP,
  STACK_EFFECT_TRANSITION_CLASS,
  getStackEffectStyle,
} from "@/Layer/stackEffect";
export type { StackEffectSide } from "@/Layer/stackEffect";
export type {
  LayerEntriesStore,
  LayerId,
  LayerRegistryEntry,
} from "@/Layer/types";
