// ** Exports
export {
  createActionHostRegistry,
  resetActionHostRegistriesForTests,
} from "@/Layer/actionHost";
export type { ActionHostRegistry } from "@/Layer/actionHost";
export {
  DRAWER_LEAVE_FALLBACK_MS,
  countDrawerTransitionLayers,
  getDrawerOverlayTransitionClass,
  getDrawerPanelTransitionClass,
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
  getLayerStackEntry,
  getLayerStackSnapshot,
  getModalOverlayTransitionClass,
  getModalPanelTransitionClass,
  hasHigherFocusTrap,
  hasModalTransition,
  isFocusInHigherLayer,
  isInsideNestedLayer,
  isLayerStackTop,
  pushLayerStack,
  resetLayerStackForTests,
  resolveEffectiveModalTransition,
  subscribeLayerStack,
  type LayerStackHandle,
  type LayerStackSnapshotEntry,
} from "@/Layer/modal";
export {
  closeAllLayers,
  closeLayer,
  closeTopLayer,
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
  trimLayersToMax,
  updateLayer,
  updateLayerMerged,
} from "@/Layer/registry";
export { mergeLayerShellProps } from "@/Layer/shell";
export {
  SNACKBAR_LEAVE_FALLBACK_MS,
  getSnackbarLiveRegion,
  getSnackbarTransitionClass,
  groupSnackbarsByPosition,
  hasSnackbarTransition,
  resolveEffectiveSnackbarTransition,
} from "@/Layer/snackbar";
export type {
  SnackbarPauseReason,
  SnackbarPositionGroup,
} from "@/Layer/snackbar";
export type {
  LayerEntriesStore,
  LayerId,
  LayerRegistryEntry,
} from "@/Layer/types";
