/**
 * Settings read by {@link resolveFormFieldMessages}.
 */
export type FormFieldMessagesOptions = {
  /**
   * The field has a description (prop or slot).
   */
  hasDescription: boolean;

  /**
   * The field has an error message (prop or slot).
   */
  hasErrorMessage: boolean;

  /**
   * Never shows the error message nor reserves its line.
   */
  hideErrorMessage?: boolean;

  /**
   * The field is in the error state.
   */
  invalid: boolean;

  /**
   * Keeps the description next to the error message.
   */
  showDescriptionOnError?: boolean;
};

/**
 * Which helper texts a field renders below its control.
 */
export type FormFieldMessages = {
  /**
   * An empty line is kept for the error message, so the layout does not move
   * when it shows up.
   */
  reservesErrorMessageSpace: boolean;

  /**
   * The description is rendered.
   */
  showDescriptionContent: boolean;

  /**
   * The error message is rendered.
   */
  showErrorMessageContent: boolean;

  /**
   * The error row is rendered, with the message or empty.
   */
  showErrorMessageRow: boolean;
};

/**
 * Resolves which helper texts a field renders: the error message replaces the
 * description unless `showDescriptionOnError`.
 */
export function resolveFormFieldMessages({
  invalid,
  hasDescription,
  hasErrorMessage,
  hideErrorMessage = false,
  showDescriptionOnError = false,
}: FormFieldMessagesOptions): FormFieldMessages {
  const reservesErrorMessageSpace = !hideErrorMessage && !hasDescription;
  const showErrorMessageContent =
    invalid && !hideErrorMessage && hasErrorMessage;

  return {
    showErrorMessageContent,
    reservesErrorMessageSpace,
    showErrorMessageRow: showErrorMessageContent || reservesErrorMessageSpace,
    showDescriptionContent:
      hasDescription && (!showErrorMessageContent || showDescriptionOnError),
  };
}

/**
 * Ids of the helper texts on screen, for `aria-describedby`.
 */
export function getFormFieldMessageIds(
  controlId: string,
  {
    showDescriptionContent,
    showErrorMessageContent,
  }: Pick<
    FormFieldMessages,
    "showDescriptionContent" | "showErrorMessageContent"
  >,
): string[] {
  const ids: string[] = [];

  if (showDescriptionContent) {
    ids.push(`${controlId}-description`);
  }

  if (showErrorMessageContent) {
    ids.push(`${controlId}-error`);
  }

  return ids;
}
