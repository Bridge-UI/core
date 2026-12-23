// ** External Imports
import { expect, test, vi } from "vitest";
import { computed, createApp, defineComponent, effectScope, h } from "vue";

// ** Core Imports
import {
  createNativeDateAdapter,
  defaultNativeDateAdapter,
  withDateAdapterCache,
  type DateAdapter,
} from "@bridge-ui/core/Adapters";
import { BRIDGE_UI_DEFAULT_GLOBAL } from "@bridge-ui/core/Config";

// ** Local Imports
import { useDateAdapter } from "@/Adapters/Date";
import type { BridgeUIContextApi } from "@/Provider/bridgeUITypes";
import { createBridgeUIApi } from "@/Provider/createBridgeUIApi";
import { BRIDGE_UI_INJECTION_KEY } from "@/Provider/injectionKey";

function readDateAdapter(api: BridgeUIContextApi): DateAdapter {
  let adapter: undefined | DateAdapter;

  const App = defineComponent({
    setup() {
      adapter = useDateAdapter().value;

      return () => h("div");
    },
  });

  const app = createApp(App);

  app.provide(BRIDGE_UI_INJECTION_KEY, api);
  app.mount(document.createElement("div"));

  return adapter!;
}

function createDefaultOptionsRef() {
  return computed(() => {
    return {
      global: {},
      components: {},
    };
  });
}

test("it should return global defaults when no parent and no options", () => {
  const scope = effectScope();

  scope.run(() => {
    const api = createBridgeUIApi(undefined, createDefaultOptionsRef());

    expect(api.components.value).toEqual({});
    expect(api.global.value).toEqual(BRIDGE_UI_DEFAULT_GLOBAL);
  });

  scope.stop();
});

test("it should merge options into global defaults", () => {
  const scope = effectScope();

  scope.run(() => {
    const optionsRef = computed(() => {
      return {
        components: {},
        global: { theme: "dark" },
      };
    });

    const api = createBridgeUIApi(undefined, optionsRef);

    expect(api.global.value.theme).toBe("dark");
    expect(api.global.value.locale).toBe("en-US");
  });

  scope.stop();
});

test("it should merge component config from options", () => {
  const scope = effectScope();

  scope.run(() => {
    const optionsRef = computed(() => {
      return {
        global: {},
        components: { Alert: { defaultProps: { color: "error" as const } } },
      };
    });

    const api = createBridgeUIApi(undefined, optionsRef);

    expect(api.components.value.Alert?.defaultProps?.color).toBe("error");
  });

  scope.stop();
});

test("it should inherit from parent and merge child options", () => {
  const scope = effectScope();

  scope.run(() => {
    const parentApi = createBridgeUIApi(undefined, createDefaultOptionsRef());
    parentApi.setGlobal({ theme: "dark" });

    const childOptions = computed(() => {
      return {
        components: {},
        global: { locale: "pt-BR" },
      };
    });

    const childApi = createBridgeUIApi(parentApi, childOptions);

    expect(childApi.global.value.theme).toBe("dark");
    expect(childApi.global.value.locale).toBe("pt-BR");
  });

  scope.stop();
});

test("it should update global via setGlobal", () => {
  const scope = effectScope();

  scope.run(() => {
    const api = createBridgeUIApi(undefined, createDefaultOptionsRef());

    expect(api.global.value.theme).toBe("light");

    api.setGlobal({ theme: "dark" });

    expect(api.global.value.theme).toBe("dark");
    expect(api.global.value.locale).toBe("en-US");
  });

  scope.stop();
});

test("it should update locale theme direction and timeZone via aliases", () => {
  const scope = effectScope();

  scope.run(() => {
    const api = createBridgeUIApi(undefined, createDefaultOptionsRef());

    api.setLocale("pt-BR");
    api.setTheme("dark");
    api.setDirection("rtl");
    api.setTimeZone("America/Sao_Paulo");

    expect(api.global.value.theme).toBe("dark");
    expect(api.global.value.locale).toBe("pt-BR");
    expect(api.global.value.direction).toBe("rtl");
    expect(api.global.value.timeZone).toBe("America/Sao_Paulo");
  });

  scope.stop();
});

test("it should call date adapter setLocale when setLocale is used", () => {
  const scope = effectScope();

  scope.run(() => {
    const setLocale = vi.fn();
    const dates = {
      ...createNativeDateAdapter(),
      setLocale,
    };
    const optionsRef = computed(() => {
      return {
        components: {},
        global: { dates },
      };
    });

    const api = createBridgeUIApi(undefined, optionsRef);

    api.setLocale("pt-BR");

    expect(setLocale).toHaveBeenCalledWith("pt-BR");
  });

  scope.stop();
});

test("it should call date adapter setTimeZone when setTimeZone is used", () => {
  const scope = effectScope();

  scope.run(() => {
    const setTimeZone = vi.fn();
    const dates = {
      ...createNativeDateAdapter(),
      setTimeZone,
    };
    const optionsRef = computed(() => {
      return {
        components: {},
        global: { dates },
      };
    });

    const api = createBridgeUIApi(undefined, optionsRef);

    api.setTimeZone("UTC");

    expect(api.global.value.timeZone).toBe("UTC");
    expect(setTimeZone).toHaveBeenCalledWith("UTC");
  });

  scope.stop();
});

test("it should keep a native date adapter per provider", () => {
  const scope = effectScope();

  scope.run(() => {
    const probe = new Date("2024-01-15T15:00:00.000Z");
    const utcApi = createBridgeUIApi(
      undefined,
      computed(() => {
        return {
          components: {},
          global: { timeZone: "UTC" },
        };
      }),
    );
    const saoPauloApi = createBridgeUIApi(
      undefined,
      computed(() => {
        return {
          components: {},
          global: { timeZone: "America/Sao_Paulo" },
        };
      }),
    );
    const utc = readDateAdapter(utcApi);
    const saoPaulo = readDateAdapter(saoPauloApi);

    expect(utc).not.toBe(saoPaulo);
    expect(utc.getHours(probe)).toBe(15);
    expect(saoPaulo.getHours(probe)).toBe(12);
    expect(utc).toBe(withDateAdapterCache(utcApi.nativeDates));
    expect(utc).not.toBe(withDateAdapterCache(defaultNativeDateAdapter));
  });

  scope.stop();
});

test("it should call i18n.setLocale when setLocale is used", () => {
  const scope = effectScope();

  scope.run(() => {
    const setLocale = vi.fn();
    const optionsRef = computed(() => {
      return {
        components: {},
        global: {
          i18n: {
            setLocale,
            t: (message: string) => message,
          },
        },
      };
    });

    const api = createBridgeUIApi(undefined, optionsRef);

    api.setLocale("pt-BR");

    expect(api.global.value.locale).toBe("pt-BR");
    expect(setLocale).toHaveBeenCalledWith("pt-BR");
  });

  scope.stop();
});

test("it should update components via setComponents", () => {
  const scope = effectScope();

  scope.run(() => {
    const api = createBridgeUIApi(undefined, createDefaultOptionsRef());

    api.setComponents({
      Alert: { defaultProps: { color: "success" } },
    });

    expect(api.components.value.Alert?.defaultProps?.color).toBe("success");
  });

  scope.stop();
});
