// ** External Imports
import { mount } from "@vue/test-utils";
import { expect, test } from "vitest";
import { defineComponent, h } from "vue";

// ** Local Imports
import { useQrCode, type QrCodeProps } from "@/Components/QrCode";

const libDefaults = {
  size: 160,
  rounded: "xl",
  color: "#000",
  bordered: true,
  errorLevel: "M",
  status: "active",
  background: "#fff",
} as const satisfies Partial<QrCodeProps>;

function mountUseQrCode(
  props: Partial<QrCodeProps> = {},
  listeners: Record<string, () => void> = {},
) {
  let result!: ReturnType<typeof useQrCode>;

  const Wrapper = defineComponent({
    emits: ["refresh"],
    setup(_, { emit }) {
      result = useQrCode(
        { label: "QR", value: "BRIDGE", ...props },
        libDefaults,
        emit,
      );

      return () => h("div");
    },
  });

  mount(Wrapper, { props: listeners });

  return result;
}

test("it should merge the lib defaults", () => {
  const { merged } = mountUseQrCode();

  expect(merged.value.size).toBe(160);
  expect(merged.value.rounded).toBe("xl");
  expect(merged.value.errorLevel).toBe("M");
});

test("it should be loading without a value", () => {
  const { isLoading, isExpired } = mountUseQrCode({ value: null });

  expect(isLoading.value).toBe(true);
  expect(isExpired.value).toBe(false);
});

test("it should be loading when status is loading", () => {
  const { isLoading } = mountUseQrCode({ status: "loading" });

  expect(isLoading.value).toBe(true);
});

test("it should be expired when status is expired", () => {
  const { isExpired, showRefresh } = mountUseQrCode({ status: "expired" });

  expect(isExpired.value).toBe(true);
  expect(showRefresh.value).toBe(false);
});

test("it should show refresh when expired with a refresh listener", () => {
  const { showRefresh } = mountUseQrCode(
    { status: "expired" },
    { onRefresh: () => {} },
  );

  expect(showRefresh.value).toBe(true);
});

test("it should build the svg grid from the matrix", () => {
  const { svgBind, pathBind } = mountUseQrCode();

  expect(svgBind.value.viewBox).toBe("0 0 21 21");
  expect(pathBind.value.d).toMatch(/^M0 0h7v1h-7z/);
});

test("it should keep the frame padding while loading", () => {
  const loading = mountUseQrCode({ value: null });
  const active = mountUseQrCode();

  expect(loading.rootBind.value.style).toEqual(active.rootBind.value.style);
});

test("it should forward the label to the code", () => {
  const { codeBind } = mountUseQrCode({ label: "Pix QR code" });

  expect(codeBind.value.role).toBe("img");
  expect(codeBind.value["aria-label"]).toBe("Pix QR code");
});

test("it should default the icon size to a fifth of the size", () => {
  const { hasIcon, iconBind } = mountUseQrCode({
    size: 200,
    icon: "/logo.svg",
  });

  expect(hasIcon.value).toBe(true);
  expect(iconBind.value.style).toEqual({ width: "40px", height: "40px" });
});
