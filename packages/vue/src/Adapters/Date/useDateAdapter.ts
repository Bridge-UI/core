// ** External Imports
import { computed, type ComputedRef } from "vue";

// ** Core Imports
import {
  defaultNativeDateAdapter,
  withDateAdapterCache,
  type DateAdapter,
} from "@bridge-ui/core/Adapters";

// ** Local Imports
import { useBridgeUI } from "@/Provider/useBridgeUI";

let dateAdapterForTests: undefined | DateAdapter;

/**
 * Sets a process-wide date adapter fallback. For tests only.
 */
export function setDateAdapterForTests(adapter: undefined | DateAdapter) {
  dateAdapterForTests = adapter;
}

/**
 * Returns the active date adapter from {@link BridgeUIProvider}.
 * Uses `global.dates` when set, otherwise the provider-owned native adapter.
 * Outside a provider, falls back to {@link defaultNativeDateAdapter}.
 *
 * Syncs Bridge `locale` / `timeZone` onto that adapter. Per-component
 * `timeZone` still overrides via the method argument. The adapter comes
 * wrapped by `withDateAdapterCache`, so calendars don't redo the same zone
 * conversions on every render.
 */
export function useDateAdapter(): ComputedRef<DateAdapter> {
  const bridge = useBridgeUI();

  return computed(() => {
    const adapter = withDateAdapterCache(
      bridge?.global.value.dates ??
        dateAdapterForTests ??
        bridge?.nativeDates ??
        defaultNativeDateAdapter,
    );

    if (bridge) {
      adapter.setLocale?.(bridge.global.value.locale);
      adapter.setTimeZone?.(bridge.global.value.timeZone);
    }

    return adapter;
  });
}
