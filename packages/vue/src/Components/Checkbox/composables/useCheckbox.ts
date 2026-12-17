// ** External Imports
import { get, isUndefined, omit } from "es-toolkit/compat";
import {
  computed,
  inject,
  ref,
  toValue,
  useAttrs,
  watchEffect,
  type MaybeRefOrGetter,
} from "vue";

// ** Core Imports
import { resolveControlGroupValue } from "@bridge-ui/core/Domain";
import {
  checkboxColorProps as colorProps,
  checkboxRoundedProps as roundedProps,
  checkboxSizeProps as sizeProps,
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
  CheckboxClasses,
  CheckboxOwnProps,
} from "@/Components/Checkbox/checkbox.types";
import {
  formControlBridgeKeys,
  useFormControl,
} from "@/Components/FormControl";
import { useControlGroupProps } from "@/Components/FormControl/composables/useControlGroupProps";
import { CHECKBOX_GROUP_INJECTION_KEY } from "@/Components/FormControl/controlGroupInjectionKey";
import {
  mergePartBind,
  useBridgeUIComponent,
  useBridgeUIMergedRegistryClasses,
} from "@/Utils";

const checkboxBridgeKeys = [
  "size",
  "color",
  "classes",
  "rounded",
  "variant",
  "customProps",
  "indeterminate",
  "defaultChecked",
] as const satisfies readonly (keyof CheckboxOwnProps)[];

type CheckboxLibDefaults = LibDefaultsShape<
  CheckboxOwnProps,
  "size" | "color" | "rounded"
>;

type CheckboxMerged = MergeLibDefaults<CheckboxOwnProps, CheckboxLibDefaults>;

export function useCheckbox(
  props: MaybeRefOrGetter<CheckboxOwnProps>,
  libDefaults: CheckboxLibDefaults,
  checked: MaybeRefOrGetter<boolean | undefined>,
) {
  const attrs = useAttrs();
  const inputRef = ref<null | HTMLInputElement>(null);
  const group = inject(CHECKBOX_GROUP_INJECTION_KEY, null);

  const currentProps = useControlGroupProps(
    group,
    () => ({ ...attrs, ...toValue(props) }),
    (context, { value, disabled }) => {
      const groupValue = resolveControlGroupValue(value);

      if (isUndefined(groupValue)) {
        return {};
      }

      return {
        name: context.name,
        disabled: context.isOptionDisabled(groupValue) || disabled,
      };
    },
  );

  const split = computed(() => {
    return splitComponentProps<CheckboxOwnProps, typeof checkboxBridgeKeys>({
      props: currentProps.value,
      bridgeKeys: checkboxBridgeKeys,
    });
  });

  const { merged, entry: bridgeCheckbox } = useBridgeUIComponent<
    CheckboxMerged,
    "Checkbox"
  >({
    libDefaults,
    chrome: "FormControl",
    componentName: "Checkbox",
    props: () => split.value.componentProps,
  });

  const isChecked = computed(() => {
    return Boolean(toValue(checked));
  });

  const isFilled = computed(() => {
    return isChecked.value || Boolean(merged.value.indeterminate);
  });

  const colorTokens = computed(() => {
    return mergeBridgeUILayeredClasses(
      colorProps,
      bridgeCheckbox.value?.tokens?.color,
    );
  });

  const formControl = useFormControl(
    () => omit(currentProps.value, ["variant"]),
    {
      error: false,
      hideErrorMessage: false,
      size: libDefaults.size ?? "sm",
    },
    {
      colorTokens,
      checked: isChecked,
      grouped: Boolean(group),
      componentName: "Checkbox",
      color: () => merged.value.color,
      variant: () => merged.value.variant,
      groupError: () => group?.value.error,
    },
  );

  const customProps = computed(() => {
    return merged.value.customProps;
  });

  const mergedClasses = useBridgeUIMergedRegistryClasses<CheckboxClasses>({
    entry: bridgeCheckbox,
    props: () => split.value.componentProps,
  });

  const colorClasses = computed(() => {
    return getColorToken({
      tokens: colorTokens.value,
      color: merged.value.color,
      invalid: formControl.invalidated.value,
    });
  });

  const sizeClasses = computed(() => {
    const classes = mergeBridgeUILayeredClasses(
      sizeProps,
      bridgeCheckbox.value?.tokens?.size,
    );

    return get(classes, merged.value.size ?? "sm");
  });

  const roundedClasses = computed(() => {
    const classes = mergeBridgeUILayeredClasses(
      roundedProps,
      bridgeCheckbox.value?.tokens?.rounded,
    );

    return get(classes, merged.value.rounded ?? "sm");
  });

  function syncIndeterminate() {
    if (inputRef.value) {
      inputRef.value.indeterminate = Boolean(merged.value.indeterminate);
    }
  }

  watchEffect(syncIndeterminate);

  const inputBind = computed(() => {
    return mergePartBind(
      {
        ...customProps.value?.input,
        ...formControl.controlBind.value,
        type: "checkbox",
        "aria-readonly": formControl.isReadonly.value || undefined,
        "aria-describedby": joinIdRefs(
          formControl.controlBind.value["aria-describedby"],
          customProps.value?.input?.["aria-describedby"],
        ),
      },
      omit(split.value.inheritedAttrs, [
        "class",
        "style",
        "aria-describedby",
        ...formControlBridgeKeys,
      ]),
      cn({
        "sr-only": true,
        [mergedClasses.value.input ?? ""]: true,
      }),
    );
  });

  const controlBind = computed(() => {
    return mergePartBind(
      customProps.value?.control,
      { "aria-hidden": true },
      cn({
        "inline-flex shrink-0 items-center justify-center border shadow-sm transition ease-in-out duration-100": true,
        "pointer-events-none": true,
        [sizeClasses.value ?? ""]: true,
        [roundedClasses.value ?? ""]: true,
        [colorClasses.value?.base ?? ""]: !isFilled.value,
        [colorClasses.value?.checked ?? ""]: isFilled.value,
        [mergedClasses.value.control ?? ""]: true,
      }),
    );
  });

  const iconBind = computed(() => {
    return mergePartBind(
      customProps.value?.icon,
      {},
      cn({
        [colorClasses.value?.icon ?? "text-white"]: true,
        [mergedClasses.value.icon ?? ""]: true,
      }),
    );
  });

  const indeterminateBind = computed(() => {
    return {
      class: cn({
        "block h-0.5 w-[55%] rounded-full bg-current": true,
        [colorClasses.value?.icon ?? "text-white"]: true,
      }),
    };
  });

  const fieldBind = computed(() => {
    return mergePartBind(
      {},
      {},
      cn({
        "relative inline-flex shrink-0 items-center": true,
        "cursor-pointer": !formControl.isReadonly.value,
        "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-offset-2": true,
        [colorClasses.value?.focus ?? ""]: true,
      }),
    );
  });

  return {
    merged,
    iconBind,
    inputRef,
    fieldBind,
    inputBind,
    isChecked,
    formControl,
    controlBind,
    indeterminateBind,
    syncIndeterminate,
  };
}
