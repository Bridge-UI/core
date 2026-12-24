// ** External Imports
import { describe, expect, test } from "vitest";

// ** Local Imports
import { getStackEffectStyle } from "@/Layer/stackEffect";

describe("getStackEffectStyle", () => {
  test("it should return no variables without panels above", () => {
    expect(getStackEffectStyle(0, "center")).toEqual({});
  });

  test("it should move a modal up and shrink it from the top", () => {
    expect(getStackEffectStyle(1, "center")).toEqual({
      "--bridge-stack-x": "0px",
      "--bridge-stack-y": "-16px",
      "--bridge-stack-origin": "top",
      "--bridge-stack-scale-x": "0.95",
      "--bridge-stack-scale-y": "0.95",
    });
  });

  test("it should move a drawer away from its side", () => {
    const top = getStackEffectStyle(1, "top");
    const left = getStackEffectStyle(1, "left");
    const right = getStackEffectStyle(1, "right");
    const bottom = getStackEffectStyle(1, "bottom");

    expect(top["--bridge-stack-y"]).toBe("16px");
    expect(left["--bridge-stack-x"]).toBe("16px");
    expect(right["--bridge-stack-x"]).toBe("-16px");
    expect(bottom["--bridge-stack-y"]).toBe("-16px");
    expect(left["--bridge-stack-scale-x"]).toBe("1");
    expect(top["--bridge-stack-scale-y"]).toBe("1");
  });

  test("it should grow with the depth up to two panels", () => {
    const deep = getStackEffectStyle(5, "center");

    expect(deep["--bridge-stack-y"]).toBe("-32px");
    expect(deep["--bridge-stack-scale-x"]).toBe("0.9");
  });
});
