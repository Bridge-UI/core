// ** External Imports
import { get, omit, pick } from "es-toolkit/compat";
import type { InputHTMLAttributes, MouseEvent } from "react";
import { useId, useRef } from "react";

// ** Core Imports
import type { ControlGroupVariant } from "@bridge-ui/core/Domain";
import { activateControlCard } from "@bridge-ui/core/Runtime";
import { labelSizeProps } from "@bridge-ui/core/Tokens";
import {
  cn,
  getColorToken,
  joinIdRefs,
  splitComponentProps,
  type LibDefaultsShape,
  type MergeLibDefaults,
} from "@bridge-ui/core/Utils";

// ** Local Imports
import type {
  FormControlClasses,
  FormControlOwnProps,
  FormControlProps,
} from "@/Components/FormControl/formControl.types";
import type { LabelProps } from "@/Components/Label/label.types";
import {
  derived,
  hasSlotOrProp,
  mergeNestedComponentProps,
  mergePartBind,
  useBridgeUIComponent,
  useBridgeUIMergedRegistryClasses,
} from "@/Utils";

export const formControlBridgeKeys = [
  "size",
  "error",
  "classes",
  "disabled",
  "endLabel",
  "readonly",
  "required",
  "controlId",
  "startLabel",
  "customProps",
  "description",
  "errorMessage",
  "hideErrorMessage",
] as const satisfies readonly (keyof FormControlOwnProps)[];

type FormControlLibDefaults = LibDefaultsShape<
  FormControlOwnProps,
  "size" | "error" | "hideErrorMessage"
>;

type FormControlMerged = MergeLibDefaults<
  FormControlOwnProps,
  FormControlLibDefaults
>;

/**
 * Options for {@link useFormControl}.
 */
export type FormControlOptions = {
  /**
   * Whether the control is checked, for the card.
   */
  checked?: boolean;

  /**
   * Color of the control, also applied to the card.
   */
  color?: string;

  /**
   * Color tokens of the control, with the classes of the card.
   */
  colorTokens?: { primary?: { card?: string } };

  /**
   * Public registry key that owns FormControl chrome defaults/tokens.
   * Defaults to `FormControl`; Checkbox / Radio / Switch pass their own key
   * so chrome cascades (`FormControl` → parent).
   */
  componentName?: "Radio" | "Switch" | "Checkbox" | "FormControl";

  /**
   * Whether the control is inside a group. It then hides the error message,
   * whatever the configured default, unless it has its own.
   */
  grouped?: boolean;

  /**
   * Whether the parent group is invalid.
   */
  groupError?: boolean;

  /**
   * Visual style of the control.
   */
  variant?: ControlGroupVariant;
};

export function useFormControl(
  props: Omit<FormControlProps, "field">,
  libDefaults: FormControlLibDefaults,
  options: FormControlOptions = {},
) {
  const autoId = useId();
  const activatingCard = useRef(false);

  const { componentProps, inheritedAttrs } = splitComponentProps<
    Omit<FormControlProps, "field">,
    typeof formControlBridgeKeys
  >({
    props,
    bridgeKeys: formControlBridgeKeys,
  });

  const isCard = derived(() => {
    return options.variant === "card";
  });

  const registryName = derived(() => {
    return options.componentName ?? "FormControl";
  });

  const chrome = derived(() => {
    if (registryName === "FormControl") {
      return undefined;
    }

    return "FormControl";
  });

  // Passed as a prop, so the group wins over the configured default.
  const resolvedProps = derived(() => {
    if (!options.grouped) {
      return componentProps;
    }

    return {
      ...componentProps,
      hideErrorMessage:
        componentProps.hideErrorMessage ??
        !hasSlotOrProp(
          props.slots,
          "errorMessage",
          componentProps.errorMessage,
        ),
    };
  });

  const {
    merged,
    entry: bridgeFormControl,
    chromeEntry: bridgeFormControlChrome,
  } = useBridgeUIComponent<
    FormControlMerged,
    NonNullable<FormControlOptions["componentName"]>
  >({
    chrome,
    libDefaults,
    props: resolvedProps,
    componentName: registryName,
  });

  const slots = derived(() => {
    return props.slots;
  });

  const customProps = derived(() => {
    return merged.customProps;
  });

  const inputInheritedAttrs = derived(() => {
    return omit(inheritedAttrs, [
      "style",
      "slots",
      "children",
      "className",
    ]) as InputHTMLAttributes<HTMLInputElement>;
  });

  const mergedClasses = useBridgeUIMergedRegistryClasses<FormControlClasses>({
    props: componentProps,
    entry: bridgeFormControl,
    chromeEntry: bridgeFormControlChrome,
  });

  const invalidated = derived(() => {
    return merged.error === true || options.groupError === true;
  });

  const isDisabled = derived(() => {
    return Boolean(merged.disabled);
  });

  const isChecked = derived(() => {
    return options.checked === true;
  });

  const isReadonly = derived(() => {
    return Boolean(merged.readonly);
  });

  const controlId = derived(() => {
    return merged.controlId ?? inputInheritedAttrs.id ?? autoId;
  });

  const reservesErrorMessageSpace = derived(() => {
    return !merged.hideErrorMessage;
  });

  const showErrorMessageContent = derived(() => {
    return (
      invalidated && hasSlotOrProp(slots, "errorMessage", merged.errorMessage)
    );
  });

  const hidesDescription = derived(() => {
    return showErrorMessageContent && reservesErrorMessageSpace;
  });

  const ariaDescribedBy = derived(() => {
    const ids: string[] = [];

    if (
      !hidesDescription &&
      hasSlotOrProp(slots, "description", merged.description)
    ) {
      ids.push(`${controlId}-description`);
    }

    if (hidesDescription) {
      ids.push(`${controlId}-error`);
    }

    return joinIdRefs(
      ...ids,
      (inheritedAttrs as InputHTMLAttributes<HTMLInputElement>)[
        "aria-describedby"
      ],
    );
  });

  const textSizeClass = derived(() => {
    return get(labelSizeProps, merged.size ?? "md");
  });

  const cardColorClasses = derived((): string | undefined => {
    const classes = getColorToken({
      color: options.color,
      invalid: invalidated,
      tokens: options.colorTokens,
    });

    return classes?.card ?? options.colorTokens?.primary?.card;
  });

  const rootPartBind = derived(() => {
    return mergePartBind(
      customProps?.root,
      {
        className: cn(inheritedAttrs.className),
        ...pick(inheritedAttrs, ["style"]),
      },
      cn({
        "group/form-control relative w-full": true,
        "aria-disabled:pointer-events-none aria-disabled:select-none aria-disabled:opacity-60 aria-disabled:cursor-not-allowed": true,
        "rounded-md border border-dark-200 p-3 transition has-[>div>label>input:focus-visible]:ring-2 dark:border-dark-700":
          isCard,
        "cursor-pointer": isCard && !isReadonly,
        [cardColorClasses ?? ""]: isCard,
        [mergedClasses.root ?? ""]: true,
      }),
    );
  });

  function onCardClick(event: MouseEvent<HTMLDivElement>) {
    if (activatingCard.current) {
      return;
    }

    rootPartBind.onClick?.(event);

    if (!isDisabled && !isReadonly && !event.defaultPrevented) {
      activatingCard.current = true;
      try {
        activateControlCard(event.currentTarget, event, controlId);
      } finally {
        activatingCard.current = false;
      }
    }
  }

  const rootBind = derived(() => {
    if (!isCard) {
      return rootPartBind;
    }

    return { ...rootPartBind, onClick: onCardClick };
  });

  const rowBind = derived(() => {
    return mergePartBind(
      customProps?.row,
      {},
      cn({
        "flex flex-row items-center gap-x-2": true,
        [mergedClasses.row ?? ""]: true,
      }),
    );
  });

  const fieldLabelProps = derived(() => {
    const buildLabelProps = (part: "endLabel" | "startLabel"): LabelProps => {
      return mergeNestedComponentProps(customProps?.[part], {
        size: merged.size,
        error: invalidated,
        htmlFor: controlId,
        required: merged.required,
        classes: {
          root: cn({
            "cursor-pointer": !isReadonly,
            [mergedClasses[part] ?? ""]: true,
          }),
        },
      });
    };

    return {
      endLabel: buildLabelProps("endLabel"),
      startLabel: buildLabelProps("startLabel"),
    };
  });

  const descriptionBind = derived(() => {
    return mergePartBind(
      customProps?.description,
      { id: `${controlId}-description` },
      cn({
        "mt-2 text-dark-500 dark:text-dark-400": true,
        [textSizeClass ?? ""]: true,
        [mergedClasses.description ?? ""]: true,
      }),
    );
  });

  const errorMessageBind = derived(() => {
    return mergePartBind(
      customProps?.errorMessage,
      { id: `${controlId}-error` },
      cn({
        "mt-2": true,
        "min-h-[1lh]": reservesErrorMessageSpace,
        "text-error-600 dark:text-error-400": true,
        [textSizeClass ?? ""]: true,
        [mergedClasses.errorMessage ?? ""]: true,
      }),
    );
  });

  const controlBind = derived(() => {
    return {
      id: controlId,
      disabled: isDisabled,
      readOnly: isReadonly,
      "aria-describedby": ariaDescribedBy,
      required: merged.required || undefined,
      "aria-invalid": invalidated || undefined,
    } satisfies Partial<InputHTMLAttributes<HTMLInputElement>>;
  });

  return {
    slots,
    merged,
    isCard,
    rowBind,
    rootBind,
    isChecked,
    controlId,
    isDisabled,
    isReadonly,
    controlBind,
    invalidated,
    fieldLabelProps,
    ariaDescribedBy,
    descriptionBind,
    errorMessageBind,
    hidesDescription,
    inputInheritedAttrs,
    showErrorMessageContent,
    reservesErrorMessageSpace,
  };
}

export type UseFormControlReturn = ReturnType<typeof useFormControl>;
