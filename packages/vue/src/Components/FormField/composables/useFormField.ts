// ** External Imports
import { get, isNil, omit, omitBy, pick } from "es-toolkit/compat";
import {
  computed,
  toValue,
  useId,
  useSlots,
  type HTMLAttributes,
  type InputHTMLAttributes,
  type MaybeRefOrGetter,
} from "vue";

// ** Core Imports
import {
  formFieldColorProps as colorProps,
  formFieldRoundedProps as roundedProps,
  formFieldSizeProps as sizeProps,
  formFieldVariantProps as variantProps,
} from "@bridge-ui/core/Tokens";
import {
  cn,
  getColorToken,
  joinIdRefs,
  mergeBridgeUILayeredClasses,
  splitComponentProps,
  type LibDefaultsShape,
  type MergeLibDefaults,
} from "@bridge-ui/core/Utils";

// ** Local Imports
import type {
  FormFieldClasses,
  FormFieldOwnProps,
  FormFieldSlots,
} from "@/Components/FormField/formField.types";
import type { LabelProps } from "@/Components/Label/label.types";
import {
  hasNamedSlot,
  hasSlotOrProp,
  mergeNestedComponentProps,
  mergePartBind,
  useBridgeUIComponent,
  useBridgeUIMergedRegistryClasses,
} from "@/Utils";

export type FormFieldReservedSlotName = Exclude<
  keyof FormFieldSlots,
  "default"
>;

export type FormFieldOptions = {
  /**
   * Where fallthrough attributes (`id`, `name`, `data-*`, `aria-*`, listeners…)
   * land. `class` and `style` always stay on the root.
   *
   * - `"input"` — the native control via `inputBind` (fields with an `<input>`).
   * - `"root"` — the field root via `rootBind` (fields without a native control).
   *   `id` and `aria-*` stay off the root; the field forwards them to its
   *   editable element itself (`controlId`, `ariaDescribedBy`, …).
   *
   * @default "input"
   */
  attrsTarget?: "root" | "input";

  /**
   * Public registry key that owns FormField chrome defaults/tokens.
   * Defaults to `FormField`; public fields pass their own key so chrome
   * cascades (`FormField` → `TextField`, …).
   */
  componentName?:
    | "Select"
    | "Textarea"
    | "DateField"
    | "FormField"
    | "TextField"
    | "TimeField"
    | "ColorField"
    | "NumberField"
    | "Autocomplete"
    | "StepperField"
    | "DateTimeField"
    | "PasswordField"
    | "DateRangeField"
    | "RichTextEditor"
    | "TimeRangeField"
    | "DateTimeRangeField";

  /**
   * Native control rendered by the field composable (`<input>` vs `<textarea>`).
   *
   * @default "input"
   */
  control?: () => string | undefined;

  /**
   * Values a native `<form>` submits for this field, for fields whose visible
   * control shows display text (Select labels, formatted dates) instead of the
   * value. When set, `name` / `form` move off the control onto one hidden
   * input per entry; an empty list submits nothing.
   */
  formValues?: () => readonly string[];

  /**
   * When the control is a `<textarea>`, use compact TextField-like sizing tokens.
   */
  likeInput?: () => boolean | undefined;

  /**
   * Slots rendered on `<FormField>` by the field wrapper instead of received
   * from a parent consumer. Reserves matching container inset spacing.
   */
  reservedSlots?: () => undefined | readonly FormFieldReservedSlotName[];
};

export const formFieldBridgeKeys = [
  "end",
  "size",
  "color",
  "error",
  "label",
  "start",
  "corner",
  "classes",
  "endIcon",
  "rounded",
  "variant",
  "disabled",
  "readonly",
  "required",
  "controlId",
  "errorIcon",
  "startIcon",
  "customProps",
  "description",
  "errorMessage",
  "showErrorIcon",
  "hideErrorMessage",
  "showDescriptionOnError",
] as const satisfies readonly (keyof FormFieldOwnProps)[];

type FormFieldLibDefaults = LibDefaultsShape<
  FormFieldOwnProps,
  "size" | "color" | "rounded" | "variant" | "errorIcon" | "showErrorIcon"
>;

type FormFieldMerged = MergeLibDefaults<
  FormFieldOwnProps,
  FormFieldLibDefaults
>;

/**
 * Drops the attrs that name or describe the control (`id`, `aria-*`) so a
 * root-targeted field does not duplicate them on its wrapper.
 */
function omitControlAttrs<T extends object>(attrs: T): Partial<T> {
  return omitBy(attrs, (_value, key) => {
    return key === "id" || String(key).startsWith("aria-");
  }) as Partial<T>;
}

export function useFormField(
  props: MaybeRefOrGetter<Omit<FormFieldOwnProps, "field">>,
  libDefaults: FormFieldLibDefaults,
  options: FormFieldOptions = {},
) {
  const autoId = useId();
  const slots = useSlots();

  const split = computed(() => {
    return splitComponentProps<
      Omit<FormFieldOwnProps, "field">,
      typeof formFieldBridgeKeys
    >({
      props: toValue(props),
      bridgeKeys: formFieldBridgeKeys,
    });
  });

  const registryName = options.componentName ?? "FormField";

  const chrome = registryName === "FormField" ? undefined : "FormField";

  const {
    merged,
    entry: bridgeFormField,
    chromeEntry: bridgeFormFieldChrome,
  } = useBridgeUIComponent<
    FormFieldMerged,
    NonNullable<FormFieldOptions["componentName"]>
  >({
    chrome,
    libDefaults,
    componentName: registryName,
    props: () => {
      return split.value.componentProps;
    },
  });

  const customProps = computed(() => {
    return merged.value.customProps;
  });

  const control = computed(() => {
    return options.control?.() ?? "input";
  });

  const mergedClasses = useBridgeUIMergedRegistryClasses<FormFieldClasses>({
    entry: bridgeFormField,
    chromeEntry: bridgeFormFieldChrome,
    props: () => split.value.componentProps,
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

  const variantKey = computed(() => {
    return merged.value.variant ?? "outline";
  });

  const errorIcon = computed(() => {
    return merged.value.errorIcon ?? "alert";
  });

  const isNotched = computed(() => {
    return variantKey.value === "notched";
  });

  const isStacked = computed(() => {
    return variantKey.value === "stacked";
  });

  const isUnderlined = computed(() => {
    return variantKey.value === "underlined";
  });

  const isTextareaControl = computed(() => {
    return control.value === "textarea";
  });

  const isTextareaLikeInput = computed(() => {
    return isTextareaControl.value && Boolean(options.likeInput?.());
  });

  const reservesErrorMessageSpace = computed(() => {
    return (
      !merged.value.hideErrorMessage &&
      !hasSlotOrProp(slots, "description", merged.value.description)
    );
  });

  const controlId = computed(() => {
    const inheritedId = (split.value.inheritedAttrs as HTMLAttributes).id;

    return merged.value.controlId ?? inheritedId ?? autoId;
  });

  const showErrorMessageContent = computed(() => {
    return (
      invalidated.value &&
      !merged.value.hideErrorMessage &&
      hasSlotOrProp(slots, "errorMessage", merged.value.errorMessage)
    );
  });

  const showDescriptionContent = computed(() => {
    if (!hasSlotOrProp(slots, "description", merged.value.description)) {
      return false;
    }

    if (!showErrorMessageContent.value) {
      return true;
    }

    return merged.value.showDescriptionOnError === true;
  });

  const showErrorMessageRow = computed(() => {
    return showErrorMessageContent.value || reservesErrorMessageSpace.value;
  });

  const hasInsetLabelRow = computed(() => {
    return (
      (isNotched.value || isStacked.value) &&
      (hasSlotOrProp(slots, "label", merged.value.label) ||
        hasSlotOrProp(slots, "corner", merged.value.corner))
    );
  });

  const headerJustify = computed(() => {
    if (hasSlotOrProp(slots, "label", merged.value.label)) {
      return "justify-between items-end";
    }

    return "justify-end";
  });

  const ariaDescribedBy = computed(() => {
    const ids: string[] = [];

    if (showDescriptionContent.value) {
      ids.push(`${controlId.value}-description`);
    }

    if (showErrorMessageContent.value) {
      ids.push(`${controlId.value}-error`);
    }

    return joinIdRefs(
      ...ids,
      (split.value.inheritedAttrs as HTMLAttributes)["aria-describedby"],
    );
  });

  const sizeClasses = computed(() => {
    const classes = mergeBridgeUILayeredClasses(
      sizeProps,
      get(bridgeFormFieldChrome.value ?? bridgeFormField.value, [
        "tokens",
        "size",
      ]),
    );

    return get(classes, [merged.value.size, variantKey.value]);
  });

  const colorPalette = computed(() => {
    const classes = mergeBridgeUILayeredClasses(
      colorProps,
      get(bridgeFormFieldChrome.value ?? bridgeFormField.value, [
        "tokens",
        "color",
      ]),
    );

    return getColorToken({
      tokens: classes,
      color: merged.value.color,
      invalid: invalidated.value,
    });
  });

  const roundedClasses = computed(() => {
    const classes = mergeBridgeUILayeredClasses(
      roundedProps,
      get(bridgeFormFieldChrome.value ?? bridgeFormField.value, [
        "tokens",
        "rounded",
      ]),
    );

    return get(classes, merged.value.rounded);
  });

  const variantClasses = computed(() => {
    const classes = mergeBridgeUILayeredClasses(
      variantProps,
      get(bridgeFormFieldChrome.value ?? bridgeFormField.value, [
        "tokens",
        "variant",
      ]),
    );

    return get(classes, variantKey.value);
  });

  const containerColorFocus = computed(() => {
    if (isUnderlined.value) {
      return colorPalette.value?.underlined;
    }

    return colorPalette.value?.input;
  });

  const stackedBodySpacing = computed(() => {
    if (!isStacked.value) {
      return undefined;
    }

    return cn({
      [sizeClasses.value?.insetTop ?? ""]: true,
      [sizeClasses.value?.insetStart ?? ""]: true,
      [sizeClasses.value?.insetEnd ?? ""]: true,
    });
  });

  const containerSpacing = computed(() => {
    const reserved = options.reservedSlots?.() ?? [];

    const hasEndSlot = hasNamedSlot(slots, "end") || reserved.includes("end");
    const hasStartSlot =
      hasNamedSlot(slots, "start") || reserved.includes("start");

    if (isStacked.value) {
      return undefined;
    }

    if (!hasStartSlot && !hasEndSlot) {
      return sizeClasses.value?.padding;
    }

    return cn({
      [sizeClasses.value?.insetStart ?? ""]: !hasStartSlot,
      [sizeClasses.value?.insetEnd ?? ""]: !hasEndSlot,
    });
  });

  const endBind = computed(() => {
    return mergePartBind(
      customProps.value?.end,
      {},
      cn({
        "shrink-0 self-center flex items-center whitespace-nowrap select-none pointer-events-none": true,
        "text-dark-500": true,
        [colorPalette.value?.end ?? ""]: true,
        [mergedClasses.value.end ?? ""]: true,
      }),
    );
  });

  const attrsOnRoot = computed(() => {
    return options.attrsTarget === "root";
  });

  const submitsHiddenInputs = !isNil(options.formValues);

  /**
   * `name` / `form` move onto the hidden inputs when the field has them.
   */
  const submitAttrKeys = submitsHiddenInputs ? ["form", "name"] : [];

  const rootBind = computed(() => {
    const inherited = split.value.inheritedAttrs as HTMLAttributes;

    return mergePartBind(
      customProps.value?.root,
      {
        class: cn(inherited.class),
        ...(attrsOnRoot.value
          ? omitControlAttrs(omit(inherited, ["class", ...submitAttrKeys]))
          : pick(inherited, ["style"])),
      },
      cn({
        "group w-full relative": true,
        "aria-disabled:pointer-events-none aria-disabled:select-none aria-disabled:opacity-60": true,
        [mergedClasses.value.root ?? ""]: true,
      }),
    );
  });

  const errorBind = computed(() => {
    return mergePartBind(
      customProps.value?.errorMessage,
      {},
      cn({
        "mt-1": true,
        "min-h-[1lh]": reservesErrorMessageSpace.value,
        "text-error-600 dark:text-error-400": true,
        [sizeClasses.value?.text ?? ""]: true,
        [sizeClasses.value?.insetStart ?? ""]: true,
        [sizeClasses.value?.insetEnd ?? ""]: true,
        [mergedClasses.value.errorMessage ?? ""]: true,
      }),
    );
  });

  const hiddenInputBinds = computed((): InputHTMLAttributes[] => {
    const { name, form } = split.value.inheritedAttrs as InputHTMLAttributes;

    if (!submitsHiddenInputs || !name) {
      return [];
    }

    return (options.formValues?.() ?? []).map((value) => {
      return {
        name,
        form,
        value,
        type: "hidden",
        disabled: isDisabled.value || undefined,
      };
    });
  });

  const inputBind = computed(() => {
    return mergePartBind(
      {
        ...customProps.value?.input,
        id: controlId.value,
        disabled: isDisabled.value,
        readonly: isReadonly.value,
        "aria-describedby": ariaDescribedBy.value,
        "aria-invalid": invalidated.value || undefined,
      },
      attrsOnRoot.value
        ? {}
        : omit(split.value.inheritedAttrs, [
            "class",
            "style",
            "modelValue",
            "onUpdate:modelValue",
            ...submitAttrKeys,
          ]),
      cn({
        "flex-1 min-w-0 min-h-0 bg-transparent border-0 shadow-none": true,
        "h-full": !isTextareaControl.value && !isStacked.value,
        "max-h-none": isTextareaControl.value,
        "text-dark-900 dark:text-dark-100 placeholder:text-dark-400": true,
        "outline-none ring-0 focus:outline-none focus:ring-0": true,
        "autofill:[transition:background-color_9999s,color_9999s]": true,
        "disabled:cursor-not-allowed": true,
        [sizeClasses.value?.input ?? ""]: !isTextareaControl.value,
        [sizeClasses.value?.textarea ?? ""]: isTextareaControl.value,
        [sizeClasses.value?.textareaLikeInput ?? ""]: isTextareaLikeInput.value,
        [mergedClasses.value.input ?? ""]: true,
      }),
    );
  });

  const fieldLabelProps = computed((): LabelProps => {
    return mergeNestedComponentProps(customProps.value?.label, {
      for: controlId.value,
      size: merged.value.size,
      error: invalidated.value,
      required: merged.value.required,
      classes: {
        required: mergedClasses.value.required,
        root: cn({
          [variantClasses.value?.label ?? ""]: isNotched.value,
          [variantClasses.value?.labelAutofill ?? ""]:
            isNotched.value && !invalidated.value,
          [variantClasses.value?.labelDisabled ?? ""]:
            isNotched.value && isDisabled.value && !invalidated.value,
          [mergedClasses.value.label ?? ""]: true,
        }),
      },
    });
  });

  const startBind = computed(() => {
    return mergePartBind(
      customProps.value?.start,
      {},
      cn({
        "shrink-0 self-center flex items-center whitespace-nowrap select-none pointer-events-none": true,
        "text-dark-400": true,
        [colorPalette.value?.start ?? ""]: true,
        [mergedClasses.value.start ?? ""]: true,
      }),
    );
  });

  const fieldCornerProps = computed((): LabelProps => {
    return mergeNestedComponentProps(customProps.value?.corner, {
      for: controlId.value,
      size: merged.value.size,
      classes: {
        root: cn({
          [variantClasses.value?.corner ?? ""]: isNotched.value,
          [variantClasses.value?.cornerAutofill ?? ""]:
            isNotched.value && !invalidated.value,
          [variantClasses.value?.cornerDisabled ?? ""]:
            isNotched.value && isDisabled.value && !invalidated.value,
          [mergedClasses.value.corner ?? ""]: true,
        }),
      },
    });
  });

  const insetLabelRowBind = computed(() => {
    const hasLabel = hasSlotOrProp(slots, "label", merged.value.label);

    return mergePartBind(
      customProps.value?.header,
      {},
      cn({
        flex: true,
        "w-full shrink-0": true,
        "justify-between": hasLabel,
        "justify-end": !hasLabel,
        "items-center": isNotched.value,
        "items-end": isStacked.value,
        [variantClasses.value?.labelRow ?? ""]: hasInsetLabelRow.value,
        [mergedClasses.value.header ?? ""]: true,
      }),
    );
  });

  const headerBind = computed(() => {
    return mergePartBind(
      customProps.value?.header,
      {},
      cn({
        flex: true,
        "mb-1": true,
        [headerJustify.value]: true,
        [mergedClasses.value.header ?? ""]: true,
      }),
    );
  });

  const endIconBind = computed(() => {
    return mergePartBind(
      customProps.value?.endIcon,
      {},
      cn({
        "inline-flex shrink-0 items-center justify-center self-center":
          isStacked.value,
      }),
    );
  });

  const endSlotBind = computed(() => {
    return mergePartBind(
      customProps.value?.end,
      {},
      cn({
        "group/end wrapper-end-slot shrink-0 flex w-auto items-stretch self-stretch [&>*]:h-auto! [&>*]:min-h-0": true,
        "self-stretch min-h-0 overflow-hidden py-0.5 pe-0.5": isStacked.value,
        "h-full min-h-0 overflow-hidden py-0.5 pe-0.5": !isStacked.value,
        [mergedClasses.value.end ?? ""]: true,
      }),
    );
  });

  const stackedBodyBind = computed(() => {
    return mergePartBind(
      {},
      {},
      cn({
        "flex min-h-0 min-w-0 flex-1 flex-col": true,
        [stackedBodySpacing.value ?? ""]: true,
      }),
    );
  });

  const stackedInputRowBind = computed(() => {
    return mergePartBind(
      {},
      {},
      cn({
        "flex w-full min-w-0 flex-1 items-stretch gap-x-2": true,
        [sizeClasses.value?.controlRow ?? ""]: true,
      }),
    );
  });

  const containerBind = computed(() => {
    return mergePartBind(
      customProps.value?.container,
      {
        "data-bridge-variant": variantKey.value,
        "data-bridge-rounded": merged.value.rounded ?? "md",
      },
      cn({
        "group/field relative flex flex-row items-stretch overflow-hidden":
          isStacked.value,
        "group/field relative flex justify-start gap-x-2 items-stretch":
          !isStacked.value,
        "transition-all ease-in-out duration-150 outline-none": true,
        [sizeClasses.value?.container ?? ""]: !isTextareaControl.value,
        [sizeClasses.value?.containerTextareaLikeInput ?? ""]:
          isTextareaLikeInput.value,
        [sizeClasses.value?.containerTextarea ?? ""]:
          isTextareaControl.value && !isTextareaLikeInput.value,
        [variantClasses.value?.container ?? ""]: true,
        [variantClasses.value?.containerAutofill ?? ""]: !invalidated.value,
        [variantClasses.value?.containerDisabled ?? ""]:
          isDisabled.value && !invalidated.value,
        [roundedClasses.value ?? ""]: !isUnderlined.value,
        [containerSpacing.value ?? ""]: true,
        [containerColorFocus.value ?? ""]: true,
        "rounded-none": isUnderlined.value,
        "bg-error-50 ring-error-500 dark:bg-error-700/10 dark:ring-error-600":
          invalidated.value && !isUnderlined.value,
        "border-error-500 dark:border-error-600":
          invalidated.value && isUnderlined.value,
        [mergedClasses.value.container ?? ""]: true,
      }),
    );
  });

  const startIconBind = computed(() => {
    return mergePartBind(
      customProps.value?.startIcon,
      {},
      cn({
        "inline-flex shrink-0 items-center justify-center self-center":
          isStacked.value,
      }),
    );
  });

  const startSlotBind = computed(() => {
    return mergePartBind(
      customProps.value?.start,
      {},
      cn({
        "group/start wrapper-start-slot shrink-0 flex w-auto items-stretch self-stretch [&>*]:h-auto! [&>*]:min-h-0": true,
        "self-stretch min-h-0 overflow-hidden py-0.5 ps-0.5": isStacked.value,
        "h-full min-h-0 overflow-hidden py-0.5 ps-0.5": !isStacked.value,
        [mergedClasses.value.start ?? ""]: true,
      }),
    );
  });

  const descriptionBind = computed(() => {
    return mergePartBind(
      customProps.value?.description,
      {},
      cn({
        "mt-1 text-dark-500 dark:text-dark-400": true,
        [sizeClasses.value?.text ?? ""]: true,
        [sizeClasses.value?.insetStart ?? ""]: true,
        [sizeClasses.value?.insetEnd ?? ""]: true,
        [mergedClasses.value.description ?? ""]: true,
      }),
    );
  });

  return {
    slots,
    merged,
    control,
    endBind,
    rootBind,
    controlId,
    errorBind,
    errorIcon,
    inputBind,
    isNotched,
    isStacked,
    startBind,
    headerBind,
    isDisabled,
    isReadonly,
    variantKey,
    endIconBind,
    endSlotBind,
    invalidated,
    containerBind,
    startIconBind,
    startSlotBind,
    fieldLabelProps,
    ariaDescribedBy,
    descriptionBind,
    stackedBodyBind,
    fieldCornerProps,
    hasInsetLabelRow,
    hiddenInputBinds,
    insetLabelRowBind,
    stackedInputRowBind,
    showErrorMessageRow,
    showDescriptionContent,
    showErrorMessageContent,
    reservesErrorMessageSpace,
  };
}

export type UseFormFieldReturn = ReturnType<typeof useFormField>;
