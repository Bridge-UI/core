// ** External Imports
import { get } from "es-toolkit/compat";

// ** Core Imports
import { formFieldSizeProps } from "@bridge-ui/core/Tokens";
import { cn, joinIdRefs } from "@bridge-ui/core/Utils";

// ** Local Imports
import type { ControlGroupOwnProps } from "@/Components/FormControl/controlGroup.types";
import type { LabelProps } from "@/Components/Label/label.types";
import { derived, hasSlotOrProp, useBridgeUIComponent } from "@/Utils";

type ControlGroupFieldOptions = Pick<
  ControlGroupOwnProps,
  "error" | "label" | "slots" | "required" | "description" | "errorMessage"
> & {
  /**
   * The `aria-describedby` set on the group.
   */
  ariaDescribedBy?: string;

  /**
   * Registry key of the options, which gives the default size.
   */
  componentName: "Radio" | "Switch" | "Checkbox";

  /**
   * ID used to build the IDs of the messages.
   */
  groupId: string;

  /**
   * Size of the options.
   */
  size?: unknown;
};

/**
 * Legend and messages of a control group.
 */
export function useControlGroupField({
  size,
  error,
  label,
  slots,
  groupId,
  required,
  description,
  errorMessage,
  componentName,
  ariaDescribedBy,
}: ControlGroupFieldOptions) {
  const { merged } = useBridgeUIComponent<
    { size?: LabelProps["size"] },
    ControlGroupFieldOptions["componentName"]
  >({
    componentName,
    chrome: "FormControl",
    libDefaults: { size: "md" },
    props: { size: size as LabelProps["size"] },
  });

  const showErrorMessage = derived(() => {
    return error === true && hasSlotOrProp(slots, "errorMessage", errorMessage);
  });

  const showDescription = derived(() => {
    return (
      !showErrorMessage && hasSlotOrProp(slots, "description", description)
    );
  });

  const messageClass = derived(() => {
    return cn(
      "mt-1",
      get(formFieldSizeProps, [merged.size ?? "md", "outline"])?.text,
    );
  });

  const descriptionBind = derived(() => {
    return {
      id: `${groupId}-description`,
      className: cn(messageClass, "text-dark-500 dark:text-dark-400"),
    };
  });

  const errorMessageBind = derived(() => {
    return {
      id: `${groupId}-error`,
      className: cn(messageClass, "text-error-600 dark:text-error-400"),
    };
  });

  const describedBy = derived(() => {
    return joinIdRefs(
      ariaDescribedBy,
      showDescription ? descriptionBind.id : undefined,
      showErrorMessage ? errorMessageBind.id : undefined,
    );
  });

  const legendProps = derived((): LabelProps => {
    return {
      error,
      required,
      size: merged.size,
      className: "mb-1",
      children: slots?.label ?? label,
    };
  });

  return {
    describedBy,
    legendProps,
    descriptionBind,
    showDescription,
    errorMessageBind,
    showErrorMessage,
    description: slots?.description ?? description,
    showLegend: hasSlotOrProp(slots, "label", label),
    errorMessage: slots?.errorMessage ?? errorMessage,
  };
}

export type UseControlGroupFieldReturn = ReturnType<
  typeof useControlGroupField
>;
