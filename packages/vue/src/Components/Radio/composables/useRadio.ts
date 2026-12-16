// ** External Imports
import { get, isNil, isUndefined, omit } from "es-toolkit/compat";
import {
  computed,
  inject,
  toValue,
  useAttrs,
  type MaybeRefOrGetter,
} from "vue";

// ** Core Imports
import { selectValuesEqual } from "@bridge-ui/core/Domain";
import {
  radioColorProps as colorProps,
  radioRoundedProps as roundedProps,
  radioSizeProps as sizeProps,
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
import {
  formControlBridgeKeys,
  useFormControl,
} from "@/Components/FormControl";
import { useControlGroupProps } from "@/Components/FormControl/composables/useControlGroupProps";
import { RADIO_GROUP_INJECTION_KEY } from "@/Components/FormControl/controlGroupInjectionKey";
import { NATIVE_RADIO_VALUE } from "@/Components/Radio/composables/useRadioModel";
import type {
  RadioClasses,
  RadioOwnProps,
} from "@/Components/Radio/radio.types";
import {
  mergePartBind,
  useBridgeUIComponent,
  useBridgeUIMergedRegistryClasses,
} from "@/Utils";

const radioBridgeKeys = [
  "name",
  "size",
  "color",
  "value",
  "classes",
  "rounded",
  "variant",
  "customProps",
  "defaultChecked",
] as const satisfies readonly (keyof RadioOwnProps)[];

type RadioLibDefaults = LibDefaultsShape<
  RadioOwnProps,
  "size" | "color" | "rounded"
>;

type RadioMerged = MergeLibDefaults<RadioOwnProps, RadioLibDefaults>;

export function useRadio(
  props: MaybeRefOrGetter<RadioOwnProps>,
  libDefaults: RadioLibDefaults,
  modelValue: MaybeRefOrGetter<number | string | undefined>,
) {
  const attrs = useAttrs();
  const group = inject(RADIO_GROUP_INJECTION_KEY, null);

  const currentProps = useControlGroupProps(
    group,
    () => ({ ...attrs, ...toValue(props) }),
    (context, { value }) => {
      if (isUndefined(value)) {
        return {};
      }

      return { name: context.name, defaultChecked: false };
    },
  );

  const split = computed(() => {
    return splitComponentProps<RadioOwnProps, typeof radioBridgeKeys>({
      props: currentProps.value,
      bridgeKeys: radioBridgeKeys,
    });
  });

  const { merged, entry: bridgeRadio } = useBridgeUIComponent<
    RadioMerged,
    "Radio"
  >({
    libDefaults,
    chrome: "FormControl",
    componentName: "Radio",
    props: () => split.value.componentProps,
  });

  const isChecked = computed(() => {
    const selected = toValue(modelValue);

    if (isNil(selected)) {
      return false;
    }

    return selectValuesEqual(
      selected,
      merged.value.value ?? NATIVE_RADIO_VALUE,
    );
  });

  const colorTokens = computed(() => {
    return mergeBridgeUILayeredClasses(
      colorProps,
      bridgeRadio.value?.tokens?.color,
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
      componentName: "Radio",
      grouped: Boolean(group),
      color: () => merged.value.color,
      variant: () => merged.value.variant,
      groupError: () => group?.value.error,
    },
  );

  const customProps = computed(() => {
    return merged.value.customProps;
  });

  const mergedClasses = useBridgeUIMergedRegistryClasses<RadioClasses>({
    entry: bridgeRadio,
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
      bridgeRadio.value?.tokens?.size,
    );

    return get(classes, merged.value.size ?? "sm");
  });

  const roundedClasses = computed(() => {
    const classes = mergeBridgeUILayeredClasses(
      roundedProps,
      bridgeRadio.value?.tokens?.rounded,
    );

    return get(classes, merged.value.rounded ?? "full");
  });

  const inputBind = computed(() => {
    return mergePartBind(
      {
        ...customProps.value?.input,
        ...formControl.controlBind.value,
        type: "radio",
        name: merged.value.name,
        value: merged.value.value,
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
        [colorClasses.value?.base ?? ""]: !isChecked.value,
        [colorClasses.value?.checked ?? ""]: isChecked.value,
        [mergedClasses.value.control ?? ""]: true,
      }),
    );
  });

  const dotBind = computed(() => {
    return mergePartBind(
      customProps.value?.dot,
      {},
      cn({
        "rounded-full transition-transform duration-100": true,
        [colorClasses.value?.dot ?? "bg-white"]: true,
        "scale-0": !isChecked.value,
        "scale-100": isChecked.value,
        "h-[42%] w-[42%]": true,
        [mergedClasses.value.dot ?? ""]: true,
      }),
    );
  });

  const fieldBind = computed(() => {
    return mergePartBind(
      {},
      {},
      cn({
        "relative inline-flex shrink-0 items-center": true,
        "cursor-pointer": !formControl.isReadonly.value,
        "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-offset-2": true,
        [roundedClasses.value ?? ""]: true,
        [colorClasses.value?.focus ?? ""]: true,
      }),
    );
  });

  return {
    merged,
    dotBind,
    fieldBind,
    inputBind,
    isChecked,
    formControl,
    controlBind,
  };
}
