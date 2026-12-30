// ** External Imports
import { get, isArray, isFunction, isNil } from "es-toolkit/compat";
import {
  computed,
  defineComponent,
  toValue,
  unref,
  type ComponentPublicInstance,
  type ComputedRef,
  type MaybeRefOrGetter,
} from "vue";

// ** Core Imports
import type { BridgeUIComponentsConfig } from "@bridge-ui/core/Config";
import {
  resolveDefaultTextSizeClass,
  resolveFieldShowFooter,
  resolvePickerFill,
  type ResolvedFieldOverlay,
} from "@bridge-ui/core/Domain";
import type { FormFieldSize, IconSize } from "@bridge-ui/core/Tokens";
import {
  applyBridgeUIRegistryDefaults,
  createMergeNestedComponentProps,
  createMergePartBind,
  getBridgeUIRegistryDefaultProp,
  mergeBridgeUILayeredClasses,
  mergePropsWithBridgeUIDefaults,
} from "@bridge-ui/core/Utils";

// ** Local Imports
import { useBridgeUI } from "@/Provider/useBridgeUI";

type RegistryEntryFor<K extends keyof BridgeUIComponentsConfig> = NonNullable<
  BridgeUIComponentsConfig[K]
>;

type BridgeUIRegistryChromeEntry = {
  classes?: object;
  defaultProps?: object;
  tokens?: object;
};

export type UseBridgeUIComponentReturn<
  P extends object,
  K extends keyof BridgeUIComponentsConfig = keyof BridgeUIComponentsConfig,
> = {
  bridge: ReturnType<typeof useBridgeUI>;
  chromeEntry: ComputedRef<undefined | BridgeUIRegistryChromeEntry>;
  components: ComputedRef<null | BridgeUIComponentsConfig>;
  entry: ComputedRef<undefined | RegistryEntryFor<K>>;
  merged: ComputedRef<P>;
};

/**
 * Defines a renderless component for unit tests (avoids Vue "missing template" warnings).
 */
export function defineHeadlessComponent(setup: () => void) {
  return defineComponent({
    name: "HeadlessTestComponent",
    setup() {
      setup();

      return () => null;
    },
  });
}

/**
 * Calls a listener taken from attrs. Vue folds several listeners for the same
 * event (`@keydown.enter` + `@keydown.esc`) into an array.
 */
export function callListener<Args extends unknown[]>(
  listener: unknown,
  ...args: Args
): void {
  const listeners = isArray(listener) ? listener : [listener];

  listeners.forEach((fn) => {
    if (isFunction(fn)) {
      fn(...args);
    }
  });
}

/**
 * Merges Vue-specific classes into the `class` attribute.
 */
export const mergePartBind = createMergePartBind("class");

/**
 * Merges consumer nested-component props with package defaults (consumer wins).
 */
export const mergeNestedComponentProps =
  createMergeNestedComponentProps(mergePartBind);

/**
 * Registry entry + props merged with Bridge defaults for a named component.
 * `chrome` inherits another entry's `classes` / `defaultProps` (e.g.
 * `"FormField"`) and, for form chrome, `global.formDefaults`.
 * Colorable components (or their chrome) also receive `global.defaultColor`.
 */
export function useBridgeUIComponent<
  P extends object,
  K extends keyof BridgeUIComponentsConfig = keyof BridgeUIComponentsConfig,
>({
  props,
  chrome,
  libDefaults,
  componentName,
}: {
  chrome?: MaybeRefOrGetter<undefined | keyof BridgeUIComponentsConfig>;
  componentName?: K;
  libDefaults?: Partial<P>;
  props: MaybeRefOrGetter<Partial<P>>;
}): UseBridgeUIComponentReturn<P, K> {
  const bridge = useBridgeUI();

  const components = computed(() => {
    return isNil(bridge) ? null : unref(bridge.components);
  });

  const entry = computed((): undefined | RegistryEntryFor<K> => {
    if (!componentName) {
      return undefined;
    }

    return get(components.value, componentName) as
      undefined | RegistryEntryFor<K>;
  });

  const chromeEntry = computed((): undefined | BridgeUIRegistryChromeEntry => {
    const chromeName = toValue(chrome);

    if (!chromeName) {
      return undefined;
    }

    return get(components.value, chromeName) as
      undefined | BridgeUIRegistryChromeEntry;
  });

  const merged = computed(() => {
    return mergePropsWithBridgeUIDefaults({
      libDefaults,
      componentName,
      props: toValue(props) as P,
      chromeName: toValue(chrome),
      components: components.value,
      defaultColor: bridge?.global.value.defaultColor,
      formDefaults: bridge?.global.value.formDefaults,
    }) as P;
  });

  return {
    entry,
    bridge,
    merged,
    components,
    chromeEntry,
  };
}

/**
 * Resolves Cancel / Apply visibility: instance prop, then registry
 * `defaultProps.showFooter` (component, then `chrome`), then the overlay
 * default from core.
 */
export function useFieldShowFooter({
  chrome,
  overlay,
  showFooter,
  componentName,
}: {
  chrome?: MaybeRefOrGetter<undefined | keyof BridgeUIComponentsConfig>;
  componentName: undefined | keyof BridgeUIComponentsConfig;
  overlay: MaybeRefOrGetter<ResolvedFieldOverlay>;
  showFooter: MaybeRefOrGetter<boolean | undefined>;
}): ComputedRef<boolean> {
  const bridge = useBridgeUI();

  return computed(() => {
    const registryShowFooter = getBridgeUIRegistryDefaultProp<boolean>({
      componentName,
      prop: "showFooter",
      chromeName: toValue(chrome),
      components: unref(bridge?.components),
    });

    return resolveFieldShowFooter(
      toValue(showFooter) ?? registryShowFooter,
      toValue(overlay),
    );
  });
}

/**
 * Resolves picker fill: instance prop, then registry `defaultProps.fill`
 * (component, then `chrome`), then the overlay default from core.
 */
export function usePickerFill({
  fill,
  chrome,
  overlay,
  componentName,
}: {
  chrome?: MaybeRefOrGetter<undefined | keyof BridgeUIComponentsConfig>;
  componentName: undefined | keyof BridgeUIComponentsConfig;
  fill: MaybeRefOrGetter<boolean | undefined>;
  overlay?: MaybeRefOrGetter<undefined | ResolvedFieldOverlay>;
}): ComputedRef<boolean> {
  const bridge = useBridgeUI();

  return computed(() => {
    const registryFill = getBridgeUIRegistryDefaultProp<boolean>({
      prop: "fill",
      componentName,
      chromeName: toValue(chrome),
      components: unref(bridge?.components),
    });

    return resolvePickerFill(toValue(fill) ?? registryFill, toValue(overlay));
  });
}

/**
 * Own props of a picker field, completed with the registry `defaultProps` of
 * the field. The field forwards them to its picker, so they need to be resolved
 * before that.
 */
export function usePickerFieldProps<P extends object>({
  props,
  bridgeKeys,
  componentName,
}: {
  bridgeKeys: ReadonlyArray<keyof P>;
  componentName: keyof BridgeUIComponentsConfig;
  props: MaybeRefOrGetter<P>;
}): ComputedRef<P> {
  const bridge = useBridgeUI();

  return computed(() => {
    return applyBridgeUIRegistryDefaults({
      bridgeKeys,
      componentName,
      props: toValue(props),
      components: unref(bridge?.components),
    });
  });
}

/**
 * Font-size classes of the default `Text` size (registry
 * `Text.defaultProps.size`, then `sm`), for text in components without a
 * `size` prop that can't render a `Text` element.
 */
export function useDefaultTextSizeClass(): ComputedRef<string> {
  const bridge = useBridgeUI();

  return computed(() => {
    return resolveDefaultTextSizeClass(unref(bridge?.components));
  });
}

/**
 * Merges chrome `classes`, public registry `classes`, and instance `props.classes`.
 */
export function useBridgeUIMergedRegistryClasses<C extends object>({
  entry,
  props,
  chromeEntry,
}: {
  chromeEntry?: ComputedRef<undefined | { classes?: object }>;
  entry: ComputedRef<undefined | { classes?: object }>;
  props: MaybeRefOrGetter<{ classes?: Partial<C> }>;
}) {
  return computed(() => {
    return mergeBridgeUILayeredClasses(
      get(chromeEntry?.value, "classes") as undefined | Partial<C>,
      get(entry.value, "classes") as undefined | Partial<C>,
      toValue(props).classes,
    );
  });
}

/**
 * Maps a form field `size` to the `Icon` size used by field adornments.
 */
export function resolveFieldAdornmentIconSize(
  fieldSize?: keyof FormFieldSize,
): keyof IconSize {
  // prettier-ignore
  return get(
    {
      "xs": "xs",
      "sm": "sm",
      "md": "md",
      "lg": "md",
      "xl": "lg",
      "2xs": "xs",
      "2xl": "lg",
    },
    fieldSize ?? "md",
  ) as keyof IconSize;
}

/**
 * Resolves a Vue template ref callback value to an HTMLElement.
 */
export function resolveVnodeRefElement(
  element: null | Element | ComponentPublicInstance,
): null | HTMLElement {
  if (element instanceof HTMLElement) {
    return element;
  }

  if (element && "$el" in element) {
    const el = element.$el;

    return el instanceof HTMLElement ? el : null;
  }

  return null;
}

// ** Exports
export {
  hasNamedSlot,
  hasSlotOrProp,
  isPropPresent,
  presentSlotNames,
  RenderFn,
} from "@/Utils/slotOrProp";
export { useBreakpoint } from "@/Utils/useBreakpoint";
export type { UseBreakpointOptions } from "@/Utils/useBreakpoint";
export { useHoldRepeat } from "@/Utils/useHoldRepeat";
export type {
  HoldRepeatAction,
  UseHoldRepeatOptions,
} from "@/Utils/useHoldRepeat";
export { useOptionalModel } from "@/Utils/useOptionalModel";
export { useWheelNavigation } from "@/Utils/useWheelNavigation";
export type { UseWheelNavigationOptions } from "@/Utils/useWheelNavigation";
