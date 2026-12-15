// ** External Imports
import { get, omit } from "es-toolkit/compat";
import { computed, toValue, useAttrs, type MaybeRefOrGetter } from "vue";

// ** Core Imports
import {
  switchColorProps as colorProps,
  switchRoundedProps as roundedProps,
  switchSizeProps as sizeProps,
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
import type {
  SwitchClasses,
  SwitchOwnProps,
} from "@/Components/Switch/switch.types";
import {
  mergePartBind,
  useBridgeUIComponent,
  useBridgeUIMergedRegistryClasses,
} from "@/Utils";

const switchBridgeKeys = [
  "size",
  "color",
  "classes",
  "rounded",
  "variant",
  "customProps",
  "defaultChecked",
] as const satisfies readonly (keyof SwitchOwnProps)[];

type SwitchLibDefaults = LibDefaultsShape<
  SwitchOwnProps,
  "size" | "color" | "rounded"
>;

type SwitchMerged = MergeLibDefaults<SwitchOwnProps, SwitchLibDefaults>;

export function useSwitch(
  props: MaybeRefOrGetter<SwitchOwnProps>,
  libDefaults: SwitchLibDefaults,
  checked: MaybeRefOrGetter<boolean | undefined>,
) {
  const attrs = useAttrs();

  const split = computed(() => {
    return splitComponentProps<SwitchOwnProps, typeof switchBridgeKeys>({
      bridgeKeys: switchBridgeKeys,
      props: { ...attrs, ...toValue(props) },
    });
  });

  const { merged, entry: bridgeSwitch } = useBridgeUIComponent<
    SwitchMerged,
    "Switch"
  >({
    libDefaults,
    chrome: "FormControl",
    componentName: "Switch",
    props: () => split.value.componentProps,
  });

  const formControl = useFormControl(
    () => {
      const currentProps = { ...attrs, ...toValue(props) };
      return omit(currentProps, ["variant"]);
    },
    {
      error: false,
      hideErrorMessage: false,
      size: libDefaults.size ?? "sm",
    },
    {
      componentName: "Switch",
      variant: () => merged.value.variant,
    },
  );

  const customProps = computed(() => {
    return merged.value.customProps;
  });

  const mergedClasses = useBridgeUIMergedRegistryClasses<SwitchClasses>({
    entry: bridgeSwitch,
    props: () => split.value.componentProps,
  });

  const isChecked = computed(() => {
    return Boolean(toValue(checked));
  });

  const colorClasses = computed(() => {
    const classes = mergeBridgeUILayeredClasses(
      colorProps,
      bridgeSwitch.value?.tokens?.color,
    );

    return getColorToken({
      tokens: classes,
      color: merged.value.color,
      invalid: formControl.invalidated.value,
    });
  });

  const sizeClasses = computed(() => {
    const classes = mergeBridgeUILayeredClasses(
      sizeProps,
      bridgeSwitch.value?.tokens?.size,
    );

    return get(classes, merged.value.size ?? "sm");
  });

  const roundedClasses = computed(() => {
    const classes = mergeBridgeUILayeredClasses(
      roundedProps,
      bridgeSwitch.value?.tokens?.rounded,
    );

    return get(classes, merged.value.rounded ?? "full");
  });

  const inputBind = computed(() => {
    return mergePartBind(
      {
        ...customProps.value?.input,
        ...formControl.controlBind.value,
        role: "switch",
        type: "checkbox",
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

  const trackBind = computed(() => {
    return mergePartBind(
      customProps.value?.track,
      { "aria-hidden": true },
      cn({
        "block transition ease-in-out duration-100": true,
        "cursor-pointer": !formControl.isReadonly.value,
        [sizeClasses.value?.track ?? ""]: true,
        [roundedClasses.value ?? ""]: true,
        [colorClasses.value?.track ?? ""]: !isChecked.value,
        [colorClasses.value?.trackChecked ?? ""]: isChecked.value,
        [mergedClasses.value.track ?? ""]: true,
      }),
    );
  });

  const thumbBind = computed(() => {
    return mergePartBind(
      customProps.value?.thumb,
      { "aria-hidden": true },
      cn({
        "pointer-events-none absolute start-0.5 top-1/2 -translate-y-1/2 rounded-full shadow-sm transition ease-in-out duration-200": true,
        [sizeClasses.value?.thumb ?? ""]: true,
        [sizeClasses.value?.thumbCheckedTranslate ?? ""]: isChecked.value,
        [colorClasses.value?.thumb ?? ""]: true,
        [mergedClasses.value.thumb ?? ""]: true,
      }),
    );
  });

  const fieldBind = computed(() => {
    return mergePartBind(
      {},
      {},
      cn({
        "relative inline-flex shrink-0 select-none": true,
        "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-offset-2": true,
        [roundedClasses.value ?? ""]: true,
        [colorClasses.value?.focus ?? ""]: true,
      }),
    );
  });

  return {
    merged,
    fieldBind,
    inputBind,
    isChecked,
    thumbBind,
    trackBind,
    formControl,
  };
}
