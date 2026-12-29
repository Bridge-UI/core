// ** External Imports
import { describe, expect, test } from "vitest";

// ** Local Imports
import {
  getFormFieldMessageIds,
  resolveFormFieldMessages,
} from "@/Domain/formField";

describe("resolveFormFieldMessages", () => {
  test("it should reserve the error line without a description", () => {
    expect(
      resolveFormFieldMessages({
        invalid: false,
        hasDescription: false,
        hasErrorMessage: true,
      }),
    ).toEqual({
      showErrorMessageRow: true,
      showDescriptionContent: false,
      showErrorMessageContent: false,
      reservesErrorMessageSpace: true,
    });
  });

  test("it should replace the description with the error message", () => {
    const options = {
      invalid: true,
      hasDescription: true,
      hasErrorMessage: true,
    };

    expect(resolveFormFieldMessages(options)).toEqual({
      showErrorMessageRow: true,
      showDescriptionContent: false,
      showErrorMessageContent: true,
      reservesErrorMessageSpace: false,
    });
    expect(
      resolveFormFieldMessages({ ...options, showDescriptionOnError: true })
        .showDescriptionContent,
    ).toBe(true);
  });

  test("it should keep the description when the error message is hidden", () => {
    expect(
      resolveFormFieldMessages({
        invalid: true,
        hasDescription: true,
        hasErrorMessage: true,
        hideErrorMessage: true,
      }),
    ).toEqual({
      showErrorMessageRow: false,
      showDescriptionContent: true,
      showErrorMessageContent: false,
      reservesErrorMessageSpace: false,
    });
  });
});

describe("getFormFieldMessageIds", () => {
  test("it should list only the helper texts on screen", () => {
    expect(
      getFormFieldMessageIds("name", {
        showDescriptionContent: false,
        showErrorMessageContent: false,
      }),
    ).toEqual([]);
    expect(
      getFormFieldMessageIds("name", {
        showDescriptionContent: true,
        showErrorMessageContent: true,
      }),
    ).toEqual(["name-description", "name-error"]);
  });
});
