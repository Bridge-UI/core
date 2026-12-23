// ** External Imports
import { toMerged } from "es-toolkit/object";
import { computed, shallowRef, type ComputedRef } from "vue";

// ** Core Imports
import {
  createNativeDateAdapter,
  withDateAdapterCache,
} from "@bridge-ui/core/Adapters";
import {
  BRIDGE_UI_DEFAULT_GLOBAL,
  mergeBridgeUIComponents,
  mergeBridgeUIGlobal,
  type BridgeUIComponentsConfig,
  type BridgeUIGlobal,
  type Direction,
} from "@bridge-ui/core/Config";

// ** Local Imports
import type { BridgeUIContextApi } from "@/Provider/bridgeUITypes";

export function createBridgeUIApi(
  parent: undefined | BridgeUIContextApi,
  optionsRef: ComputedRef<{
    components: BridgeUIComponentsConfig;
    global: Partial<BridgeUIGlobal>;
  }>,
): BridgeUIContextApi {
  const globalPatch = shallowRef<Partial<BridgeUIGlobal>>({});

  const componentsPatch = shallowRef<BridgeUIComponentsConfig>({});

  const nativeDates = createNativeDateAdapter();

  const baseGlobal = computed(() => {
    return mergeBridgeUIGlobal({
      partials: [optionsRef.value.global],
      base: parent ? parent.global.value : BRIDGE_UI_DEFAULT_GLOBAL,
    });
  });

  const global = computed(() => {
    return mergeBridgeUIGlobal({
      base: baseGlobal.value,
      partials: [globalPatch.value],
    });
  });

  const baseComponents = computed(() => {
    return mergeBridgeUIComponents({
      partials: [optionsRef.value.components],
      base: parent ? parent.components.value : {},
    });
  });

  const components = computed(() => {
    return mergeBridgeUIComponents({
      base: baseComponents.value,
      partials: [componentsPatch.value],
    });
  });

  function setGlobal(patch: Partial<BridgeUIGlobal>) {
    const { icons, ...rest } = patch;
    const next = toMerged(globalPatch.value, rest) as Partial<BridgeUIGlobal>;

    if (icons !== undefined) {
      next.icons = icons;
    }

    globalPatch.value = next;
  }

  function setTheme(theme: string) {
    setGlobal({ theme });
  }

  function setLocale(locale: string) {
    setGlobal({ locale });
    global.value.i18n?.setLocale?.(locale);
    (global.value.dates ?? nativeDates).setLocale?.(locale);
  }

  function setTimeZone(timeZone: string) {
    setGlobal({ timeZone });
    withDateAdapterCache(global.value.dates ?? nativeDates).setTimeZone?.(
      timeZone,
    );
  }

  function setDirection(direction: Direction) {
    setGlobal({ direction });
  }

  function setComponents(patch: BridgeUIComponentsConfig) {
    componentsPatch.value = mergeBridgeUIComponents({
      partials: [patch],
      base: componentsPatch.value,
    });
  }

  return {
    global,
    setTheme,
    setGlobal,
    setLocale,
    components,
    nativeDates,
    setTimeZone,
    setDirection,
    setComponents,
  };
}
