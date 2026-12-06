// ** External Imports
import { mount } from "@vue/test-utils";
import { expect, test, vi } from "vitest";
import { h } from "vue";

// ** Local Imports
import { QrCode } from "@/Components/QrCode";
import BridgeUIProvider from "@/Provider/BridgeUIProvider.vue";

test("it should render the code as an image with the label", () => {
  const wrapper = mount(QrCode, {
    props: { value: "BRIDGE", label: "Order QR code" },
  });

  const code = wrapper.find("[role='img']");

  expect(code.attributes("aria-label")).toBe("Order QR code");
  expect(code.find("svg").attributes("aria-hidden")).toBe("true");
  expect(code.find("path").attributes("d")).toMatch(/^M\d/);
});

test("it should size the code and the quiet zone", () => {
  const wrapper = mount(QrCode, {
    props: { size: 210, label: "QR", value: "BRIDGE" },
  });

  const root = wrapper.element as HTMLElement;
  const code = wrapper.find("[role='img']").element as HTMLElement;

  expect(code.style.width).toBe("210px");
  expect(root.style.padding).toBe("20px");
});

test("it should keep the svg grid at the module count", () => {
  const wrapper = mount(QrCode, { props: { label: "QR", value: "BRIDGE" } });

  const svg = wrapper.find("svg");

  expect(svg.attributes("viewBox")).toBe("0 0 21 21");
  expect(svg.attributes("shape-rendering")).toBe("crispEdges");
});

test("it should use a light frame and dark modules by default", () => {
  const wrapper = mount(QrCode, { props: { label: "QR", value: "BRIDGE" } });

  const root = wrapper.element as HTMLElement;

  expect(root.style.background).toBe("#fff");
  expect(wrapper.find("path").attributes("fill")).toBe("#000");
});

test("it should apply color and background", () => {
  const wrapper = mount(QrCode, {
    props: {
      label: "QR",
      value: "BRIDGE",
      color: "#123456",
      background: "#fafafa",
    },
  });

  const root = wrapper.element as HTMLElement;

  expect(root.style.background).toBe("#fafafa");
  expect(wrapper.find("path").attributes("fill")).toBe("#123456");
});

test("it should show a skeleton while loading", () => {
  const wrapper = mount(QrCode, {
    props: { label: "QR", value: "BRIDGE", status: "loading" },
  });

  const code = wrapper.find("[role='img']");

  expect(code.find("svg").exists()).toBe(false);
  expect(code.attributes("aria-busy")).toBe("true");
  expect(code.find(".animate-pulse").exists()).toBe(true);
});

test("it should load when value is null", () => {
  const wrapper = mount(QrCode, { props: { value: null, label: "QR" } });

  expect(wrapper.find("[role='img']").attributes("aria-busy")).toBe("true");
});

test("it should render the loading slot", () => {
  const wrapper = mount(QrCode, {
    props: { value: null, label: "QR" },
    slots: { loading: () => h("span", "Wait") },
  });

  expect(wrapper.text()).toContain("Wait");
  expect(wrapper.find(".animate-pulse").exists()).toBe(false);
});

test("it should dim the code and announce when expired", () => {
  const wrapper = mount(QrCode, {
    props: { label: "QR", value: "BRIDGE", status: "expired" },
  });

  const overlay = wrapper.find("[aria-live='polite']");

  expect(overlay.text()).toBe("Code expired");
  expect(wrapper.find("[role='img']").classes()).toContain("opacity-15");
});

test("it should keep an empty live region while active", () => {
  const wrapper = mount(QrCode, { props: { label: "QR", value: "BRIDGE" } });

  const overlay = wrapper.find("[aria-live='polite']");

  expect(overlay.text()).toBe("");
  expect(overlay.classes()).toContain("pointer-events-none");
});

test("it should show the refresh button only with a refresh listener", () => {
  const props = { label: "QR", value: "BRIDGE", status: "expired" } as const;

  const plain = mount(QrCode, { props });
  const listened = mount(QrCode, { props: { ...props, onRefresh: () => {} } });

  expect(plain.find("button").exists()).toBe(false);
  expect(listened.find("button").text()).toContain("Refresh");
});

test("it should show the refresh button with a once refresh listener", () => {
  const wrapper = mount(QrCode, {
    props: {
      label: "QR",
      value: "BRIDGE",
      status: "expired",
      onRefreshOnce: () => {},
    },
  });

  expect(wrapper.find("button").exists()).toBe(true);
});

test("it should emit refresh when refresh is pressed", async () => {
  const onRefresh = vi.fn();

  const wrapper = mount(QrCode, {
    props: { onRefresh, label: "QR", value: "BRIDGE", status: "expired" },
  });

  await wrapper.find("button").trigger("click");

  expect(onRefresh).toHaveBeenCalledTimes(1);
  expect(wrapper.emitted("refresh")).toHaveLength(1);
});

test("it should not show the refresh button while active", () => {
  const wrapper = mount(QrCode, {
    props: { label: "QR", value: "BRIDGE", onRefresh: () => {} },
  });

  expect(wrapper.find("button").exists()).toBe(false);
});

test("it should render the expired slot", () => {
  const wrapper = mount(QrCode, {
    slots: { expired: () => h("span", "Pay again") },
    props: {
      label: "QR",
      value: "BRIDGE",
      status: "expired",
      onRefresh: () => {},
    },
  });

  expect(wrapper.text()).toContain("Pay again");
  expect(wrapper.find("button").exists()).toBe(false);
});

test("it should draw the icon in the center", () => {
  const wrapper = mount(QrCode, {
    props: {
      label: "QR",
      value: "BRIDGE",
      errorLevel: "H",
      icon: "/logo.svg",
    },
  });

  const icon = wrapper.find("img");

  expect(icon.attributes("alt")).toBe("");
  expect(icon.attributes("src")).toBe("/logo.svg");
  expect((icon.element as HTMLElement).style.width).toBe("32px");
});

test("it should clear the modules under the icon", () => {
  const plain = mount(QrCode, { props: { label: "QR", value: "BRIDGE" } });

  const withIcon = mount(QrCode, {
    props: { label: "QR", iconSize: 64, value: "BRIDGE", icon: "/logo.svg" },
  });

  expect(withIcon.find("path").attributes("d")).not.toBe(
    plain.find("path").attributes("d"),
  );
});

test("it should draw the border only when bordered", async () => {
  const wrapper = mount(QrCode, { props: { value: "A", label: "QR" } });

  expect(wrapper.classes()).toContain("border");
  expect(wrapper.classes()).toContain("rounded-xl");

  await wrapper.setProps({ bordered: false });

  expect(wrapper.classes()).not.toContain("border-dark-200");
});

test("it should apply classes and customProps", () => {
  const wrapper = mount(QrCode, {
    attrs: { class: "custom-root" },
    props: {
      label: "QR",
      value: "BRIDGE",
      classes: { code: "custom-code" },
      customProps: { code: { "data-testid": "code" } as object },
    },
  });

  expect(wrapper.classes()).toContain("custom-root");
  expect(wrapper.find("[data-testid='code']").classes()).toContain(
    "custom-code",
  );
});

test("it should apply QrCode defaultProps from BridgeUIProvider", () => {
  const wrapper = mount(BridgeUIProvider, {
    slots: {
      default: () => h(QrCode, { label: "QR", value: "BRIDGE" }),
    },
    props: {
      components: {
        QrCode: { defaultProps: { size: 84, color: "#123456" } },
      },
    },
  });

  const code = wrapper.find("[role='img']").element as HTMLElement;

  expect(code.style.width).toBe("84px");
  expect(wrapper.find("path").attributes("fill")).toBe("#123456");
});

test("it should translate the expired text and the refresh label", () => {
  const messages: Record<string, string> = {
    Refresh: "Atualizar",
    "Code expired": "Código expirado",
  };

  const wrapper = mount(BridgeUIProvider, {
    props: {
      global: {
        i18n: {
          t: (message: string) => {
            return messages[message] ?? message;
          },
        },
      },
    },
    slots: {
      default: () =>
        h(QrCode, {
          value: "A",
          label: "QR",
          status: "expired",
          onRefresh: () => {},
        }),
    },
  });

  expect(wrapper.text()).toContain("Código expirado");
  expect(wrapper.find("button").text()).toContain("Atualizar");
});
