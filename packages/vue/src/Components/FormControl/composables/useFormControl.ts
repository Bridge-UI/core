// ** External Imports
import { get, pick } from "es-toolkit/compat";
import {
  computed,
  normalizeClass,
  toValue,
  useAttrs,
  useId,
  useSlots,
  type HTMLAttributes,
  type InputHTMLAttributes,
  type MaybeRefOrGetter,
} from "vue";

// ** Core Imports
import { labelSizeProps } from "@bridge-ui/core/Tokens";
import {
  cn,
  joinIdRefs,
  splitComponentProps,
  type LibDefaultsShape,
  type MergeLibDefaults,
} from "@bridge-ui/core/Utils";

// ** Local Imports
import type { ControlGroupVariant } from "@/Components/FormControl/controlGroup.types";
import type {
  FormControlClasses,
  FormControlOwnProps,
} from "@/Components/FormControl/formControl.types";
import type { LabelProps } from "@/Components/Label/label.types";
import {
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
   * Public registry key that owns FormControl chrome defaults/tokens.
   * Defaults to `FormControl`; Checkbox / Radio / Switch pass their own key
   * so chrome cascades (`FormControl` → parent).
   */
  componentName?: "Radio" | "Switch" | "Checkbox" | "FormControl";

  /**
   * Visual style of the control.
   */
  variant?: MaybeRefOrGetter<undefined | ControlGroupVariant>;
};

export function useFormControl(
  props: MaybeRefOrGetter<Omit<FormControlOwnProps, "field">>,
  libDefaults: FormControlLibDefaults,
  options: FormControlOptions = {},
) {
  const autoId = useId();
  const slots = useSlots();
  const attrs = useAttrs();

  const split = computed(() => {
    return splitComponentProps<
      Omit<FormControlOwnProps, "field">,
      typeof formControlBridgeKeys
    >({
      bridgeKeys: formControlBridgeKeys,
      props: { ...attrs, ...toValue(props) },
    });
  });

  const registryName = options.componentName ?? "FormControl";

  const chrome = registryName === "FormControl" ? undefined : "FormControl";

  const {
    merged,
    entry: bridgeFormControl,
    chromeEntry: bridgeFormControlChrome,
  } = useBridgeUIComponent<
    FormControlMerged,
    NonNullable<FormControlOptions["componentName"]>
  >({
    chrome,
    componentName: registryName,
    props: () => {
      return split.value.componentProps;
    },
    libDefaults: {
      ...libDefaults,
      get hideErrorMessage() {
        const variant = toValue(options.variant);
        return variant ? variant === "card" : libDefaults.hideErrorMessage;
      },
    },
  });

  const customProps = computed(() => {
    return merged.value.customProps;
  });

  const mergedClasses = useBridgeUIMergedRegistryClasses<FormControlClasses>({
    entry: bridgeFormControl,
    chromeEntry: bridgeFormControlChrome,
    props: () => split.value.componentProps,
  });

  const isCard = computed(() => {
    return toValue(options.variant) === "card";
  });

  const invalidated = computed(() => {
    return merged.value.error === true;
  });

  const isDisabled = computed(() => {
    return Boolean(merged.value.disabled);
  });

  const isReadonly = computed(() => {
    return Boolean(merged.value.readonly);
  });

  const controlId = computed(() => {
    const inheritedId = (split.value.inheritedAttrs as HTMLAttributes).id;

    return merged.value.controlId ?? inheritedId ?? autoId;
  });

  const reservesErrorMessageSpace = computed(() => {
    return !merged.value.hideErrorMessage;
  });

  const showErrorMessageContent = computed(() => {
    return (
      invalidated.value &&
      hasSlotOrProp(slots, "errorMessage", merged.value.errorMessage)
    );
  });

  const ariaDescribedBy = computed(() => {
    const ids: string[] = [];

    if (
      !invalidated.value &&
      hasSlotOrProp(slots, "description", merged.value.description)
    ) {
      ids.push(`${controlId.value}-description`);
    }

    if (
      invalidated.value &&
      reservesErrorMessageSpace.value &&
      hasSlotOrProp(slots, "errorMessage", merged.value.errorMessage)
    ) {
      ids.push(`${controlId.value}-error`);
    }

    return joinIdRefs(
      ...ids,
      (split.value.inheritedAttrs as HTMLAttributes)["aria-describedby"],
    );
  });

  const textSizeClass = computed(() => {
    return get(labelSizeProps, merged.value.size ?? "md");
  });

  const rootBind = computed(() => {
    return mergePartBind(
      customProps.value?.root,
      pick(split.value.inheritedAttrs, ["style"]),
      cn(
        {
          "group/form-control relative w-full": true,
          "aria-disabled:pointer-events-none aria-disabled:select-none aria-disabled:opacity-60 aria-disabled:cursor-not-allowed": true,
          [mergedClasses.value.root ?? ""]: true,
        },
        {
          "cursor-pointer rounded-md border border-dark-200 p-3 transition has-[:checked]:border-primary-500 has-[:checked]:bg-primary-50 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary-500/30 dark:border-dark-700 dark:has-[:checked]:bg-primary-950":
            isCard.value,
        },
        normalizeClass((split.value.inheritedAttrs as HTMLAttributes).class),
      ),
    );
  });

  const rowBind = computed(() => {
    return mergePartBind(
      customProps.value?.row,
      {},
      cn({
        "flex flex-row items-center gap-x-2": true,
        [mergedClasses.value.row ?? ""]: true,
      }),
    );
  });

  const fieldLabelProps = computed(() => {
    const buildLabelProps = (part: "endLabel" | "startLabel"): LabelProps => {
      return mergeNestedComponentProps(customProps.value?.[part], {
        for: controlId.value,
        size: merged.value.size,
        error: invalidated.value,
        required: merged.value.required,
        classes: {
          root: cn({
            "cursor-pointer": !isReadonly.value,
            [mergedClasses.value[part] ?? ""]: true,
          }),
        },
      });
    };

    return {
      endLabel: buildLabelProps("endLabel"),
      startLabel: buildLabelProps("startLabel"),
    };
  });

  const descriptionBind = computed(() => {
    return mergePartBind(
      customProps.value?.description,
      { id: `${controlId.value}-description` },
      cn({
        "mt-2 text-dark-500 dark:text-dark-400": true,
        [textSizeClass.value ?? ""]: true,
        [mergedClasses.value.description ?? ""]: true,
      }),
    );
  });

  const errorMessageBind = computed(() => {
    return mergePartBind(
      customProps.value?.errorMessage,
      { id: `${controlId.value}-error` },
      cn({
        "mt-2": true,
        "min-h-[1lh]": reservesErrorMessageSpace.value,
        "text-error-600 dark:text-error-400": true,
        [textSizeClass.value ?? ""]: true,
        [mergedClasses.value.errorMessage ?? ""]: true,
      }),
    );
  });

  const controlBind = computed(() => {
    return {
      id: controlId.value,
      disabled: isDisabled.value,
      readonly: isReadonly.value,
      "aria-describedby": ariaDescribedBy.value,
      required: merged.value.required || undefined,
      "aria-invalid": invalidated.value || undefined,
    } satisfies Partial<InputHTMLAttributes>;
  });

  /**
   * Native `readonly` does not stop a checkbox or radio from toggling.
   * Cancelling the click (mouse, label or Space key) keeps the control
   * focusable while its state stays put.
   */
  function preventReadonlyChange(event: Event) {
    if (isReadonly.value) {
      event.preventDefault();
    }
  }

  return {
    slots,
    merged,
    isCard,
    rowBind,
    rootBind,
    controlId,
    isDisabled,
    isReadonly,
    controlBind,
    invalidated,
    fieldLabelProps,
    descriptionBind,
    errorMessageBind,
    preventReadonlyChange,
    showErrorMessageContent,
    reservesErrorMessageSpace,
  };
}

export type UseFormControlReturn = ReturnType<typeof useFormControl>;
