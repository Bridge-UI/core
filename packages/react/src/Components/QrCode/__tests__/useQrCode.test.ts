// ** External Imports
import { renderHook } from "@testing-library/react";
import { expect, test } from "vitest";

// ** Local Imports
import {
  useQrCode,
  type QrCodeOwnProps,
  type QrCodeProps,
} from "@/Components/QrCode";

const libDefaults = {
  size: 160,
  rounded: "xl",
  color: "#000",
  bordered: true,
  errorLevel: "M",
  status: "active",
  background: "#fff",
} as const satisfies Partial<QrCodeOwnProps>;

function renderUseQrCode(props: Partial<QrCodeProps> = {}) {
  return renderHook(() =>
    useQrCode(
      { label: "QR", value: "BRIDGE", ...props },
      libDefaults as Parameters<typeof useQrCode>[1],
    ),
  );
}

test("it should merge the lib defaults", () => {
  const { result } = renderUseQrCode();

  expect(result.current.merged.size).toBe(160);
  expect(result.current.merged.rounded).toBe("xl");
  expect(result.current.merged.errorLevel).toBe("M");
});

test("it should be loading without a value", () => {
  const { result } = renderUseQrCode({ value: null });

  expect(result.current.isLoading).toBe(true);
  expect(result.current.isExpired).toBe(false);
});

test("it should be loading when status is loading", () => {
  const { result } = renderUseQrCode({ status: "loading" });

  expect(result.current.isLoading).toBe(true);
});

test("it should be expired when status is expired", () => {
  const { result } = renderUseQrCode({ status: "expired" });

  expect(result.current.isExpired).toBe(true);
  expect(result.current.showRefresh).toBe(false);
});

test("it should show refresh when expired with onRefresh", () => {
  const { result } = renderUseQrCode({
    status: "expired",
    onRefresh: () => {},
  });

  expect(result.current.showRefresh).toBe(true);
});

test("it should build the svg grid from the matrix", () => {
  const { result } = renderUseQrCode();

  expect(result.current.svgBind.viewBox).toBe("0 0 21 21");
  expect(result.current.pathBind.d).toMatch(/^M0 0h7v1h-7z/);
});

test("it should keep the frame padding while loading", () => {
  const { result: loading } = renderUseQrCode({ value: null });
  const { result: active } = renderUseQrCode();

  expect(loading.current.rootBind.style).toEqual(active.current.rootBind.style);
});

test("it should forward the label to the code", () => {
  const { result } = renderUseQrCode({ label: "Pix QR code" });

  expect(result.current.codeBind.role).toBe("img");
  expect(result.current.codeBind["aria-label"]).toBe("Pix QR code");
});

test("it should default the icon size to a fifth of the size", () => {
  const { result } = renderUseQrCode({ size: 200, icon: "/logo.svg" });

  expect(result.current.hasIcon).toBe(true);
  expect(result.current.iconBind.style).toEqual({ width: 40, height: 40 });
});

test("it should not forward slots or onRefresh to the root", () => {
  const { result } = renderUseQrCode({
    onRefresh: () => {},
    slots: { loading: null },
  });

  expect(result.current.rootBind).not.toHaveProperty("slots");
  expect(result.current.rootBind).not.toHaveProperty("onRefresh");
});
