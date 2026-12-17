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
} from "@/Components/FormControl/formControl.types";
import type { LabelProps } from "@/Components/Label/label.types";
import {
  callListener,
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
  checked?: MaybeRefOrGetter<boolean | undefined>;

  /**
   * Color of the control, also applied to the card.
   */
  color?: MaybeRefOrGetter<string | undefined>;

  /**
   * Color tokens of the control, with the classes of the card.
   */
  colorTokens?: MaybeRefOrGetter<undefined | { primary?: { card?: string } }>;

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
  groupError?: MaybeRefOrGetter<boolean | undefined>;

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

  let activatingCard = false;

  const split = computed(() => {
    return splitComponentProps<
      Omit<FormControlOwnProps, "field">,
      typeof formControlBridgeKeys
    >({
      bridgeKeys: formControlBridgeKeys,
      props: { ...attrs, ...toValue(props) },
    });
  });

  const isCard = computed(() => {
    return toValue(options.variant) === "card";
  });

  const registryName = computed(() => {
    return options.componentName ?? "FormControl";
  });

  const chrome = computed(() => {
    if (registryName.value === "FormControl") {
      return undefined;
    }

    return "FormControl";
  });

  // Passed as a prop, so the group wins over the configured default.
  const resolvedProps = computed(() => {
    const { componentProps } = split.value;

    if (!options.grouped) {
      return componentProps;
    }

    return {
      ...componentProps,
      hideErrorMessage:
        componentProps.hideErrorMessage ??
        !hasSlotOrProp(slots, "errorMessage", componentProps.errorMessage),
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
    componentName: registryName.value,
    props: () => {
      return resolvedProps.value;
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

  const invalidated = computed(() => {
    return merged.value.error === true || toValue(options.groupError) === true;
  });

  const isDisabled = computed(() => {
    return Boolean(merged.value.disabled);
  });

  const isChecked = computed(() => {
    return toValue(options.checked) === true;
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

  const hidesDescription = computed(() => {
    return showErrorMessageContent.value && reservesErrorMessageSpace.value;
  });

  const ariaDescribedBy = computed(() => {
    const ids: string[] = [];

    if (
      !hidesDescription.value &&
      hasSlotOrProp(slots, "description", merged.value.description)
    ) {
      ids.push(`${controlId.value}-description`);
    }

    if (hidesDescription.value) {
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

  const cardColorClasses = computed((): string | undefined => {
    const tokens = toValue(options.colorTokens);

    const classes = getColorToken({
      tokens,
      invalid: invalidated.value,
      color: toValue(options.color),
    });

    return classes?.card ?? tokens?.primary?.card;
  });

  const rootPartBind = computed(() => {
    return mergePartBind(
      customProps.value?.root,
      pick(split.value.inheritedAttrs, ["style"]),
      cn(
        {
          "group/form-control relative w-full": true,
          "aria-disabled:pointer-events-none aria-disabled:select-none aria-disabled:opacity-60 aria-disabled:cursor-not-allowed": true,
          "rounded-md border border-dark-200 p-3 transition has-[>div>label>input:focus-visible]:ring-2 dark:border-dark-700":
            isCard.value,
          "cursor-pointer": isCard.value && !isReadonly.value,
          [cardColorClasses.value ?? ""]: isCard.value,
          [mergedClasses.value.root ?? ""]: true,
        },
        normalizeClass((split.value.inheritedAttrs as HTMLAttributes).class),
      ),
    );
  });

  function onCardClick(event: MouseEvent) {
    if (activatingCard) {
      return;
    }

    callListener(get(rootPartBind.value, "onClick"), event);

    if (
      !isDisabled.value &&
      !isReadonly.value &&
      !event.defaultPrevented &&
      event.currentTarget instanceof HTMLElement
    ) {
      activatingCard = true;
      try {
        activateControlCard(event.currentTarget, event, controlId.value);
      } finally {
        activatingCard = false;
      }
    }
  }

  const rootBind = computed(() => {
    if (!isCard.value) {
      return rootPartBind.value;
    }

    return { ...rootPartBind.value, onClick: onCardClick };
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
    isChecked,
    controlId,
    isDisabled,
    isReadonly,
    controlBind,
    invalidated,
    fieldLabelProps,
    descriptionBind,
    errorMessageBind,
    hidesDescription,
    preventReadonlyChange,
    showErrorMessageContent,
    reservesErrorMessageSpace,
  };
}

export type UseFormControlReturn = ReturnType<typeof useFormControl>;
