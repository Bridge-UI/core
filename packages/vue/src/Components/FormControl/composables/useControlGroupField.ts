// ** External Imports
import { get } from "es-toolkit/compat";
import { computed, useAttrs, useSlots } from "vue";

// ** Core Imports
import { formFieldSizeProps } from "@bridge-ui/core/Tokens";
import { cn, joinIdRefs } from "@bridge-ui/core/Utils";

// ** Local Imports
import type { ControlGroupOwnProps } from "@/Components/FormControl/controlGroup.types";
import type { LabelOwnProps } from "@/Components/Label/label.types";
import { hasSlotOrProp, useBridgeUIComponent } from "@/Utils";

/**
 * Legend and messages of a control group. `componentName` is the registry key of
 * the options, which gives the default size, and `groupId` builds the IDs of the
 * messages.
 */
export function useControlGroupField(
  props: ControlGroupOwnProps & { size?: unknown },
  groupId: string,
  componentName: "Radio" | "Switch" | "Checkbox",
) {
  const attrs = useAttrs();
  const slots = useSlots();

  const { merged } = useBridgeUIComponent<
    { size?: LabelOwnProps["size"] },
    typeof componentName
  >({
    componentName,
    chrome: "FormControl",
    libDefaults: { size: "md" },
    props: () => ({ size: props.size as LabelOwnProps["size"] }),
  });

  const showErrorMessage = computed(() => {
    return (
      props.error === true &&
      hasSlotOrProp(slots, "errorMessage", props.errorMessage)
    );
  });

  const showDescription = computed(() => {
    return (
      !showErrorMessage.value &&
      hasSlotOrProp(slots, "description", props.description)
    );
  });

  const messageClass = computed(() => {
    return cn(
      "mt-1",
      get(formFieldSizeProps, [merged.value.size ?? "md", "outline"])?.text,
    );
  });

  const descriptionBind = computed(() => {
    return {
      id: `${groupId}-description`,
      class: cn(messageClass.value, "text-dark-500 dark:text-dark-400"),
    };
  });

  const errorMessageBind = computed(() => {
    return {
      id: `${groupId}-error`,
      class: cn(messageClass.value, "text-error-600 dark:text-error-400"),
    };
  });

  const describedBy = computed(() => {
    return joinIdRefs(
      attrs["aria-describedby"] as string | undefined,
      showDescription.value ? descriptionBind.value.id : undefined,
      showErrorMessage.value ? errorMessageBind.value.id : undefined,
    );
  });

  const legendProps = computed(() => {
    return {
      class: "mb-1",
      error: props.error,
      size: merged.value.size,
      required: props.required,
    };
  });

  return computed(() => {
    return {
      label: props.label,
      description: props.description,
      legendProps: legendProps.value,
      describedBy: describedBy.value,
      errorMessage: props.errorMessage,
      descriptionBind: descriptionBind.value,
      showDescription: showDescription.value,
      errorMessageBind: errorMessageBind.value,
      showErrorMessage: showErrorMessage.value,
    };
  });
}

export type ControlGroupField = ReturnType<
  typeof useControlGroupField
>["value"];
