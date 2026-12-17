// ** External Imports
import { get, omit } from "es-toolkit/compat";
import type { ChangeEvent } from "react";
import { useContext, useMemo } from "react";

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
import { SwitchGroupContext } from "@/Components/FormControl/controlGroup.context";
import { useControlChecked } from "@/Components/FormControl/hooks/useControlChecked";
import { useControlGroupToggle } from "@/Components/FormControl/hooks/useControlGroupToggle";
import { useFormControl } from "@/Components/FormControl/hooks/useFormControl";
import type {
  SwitchClasses,
  SwitchOwnProps,
  SwitchProps,
} from "@/Components/Switch/switch.types";
import {
  derived,
  mergePartBind,
  useBridgeUIComponent,
  useBridgeUIMergedRegistryClasses,
} from "@/Utils";

const switchBridgeKeys = [
  "size",
  "color",
  "checked",
  "classes",
  "rounded",
  "variant",
  "customProps",
  "defaultChecked",
] as const satisfies readonly (keyof SwitchProps)[];

type SwitchLibDefaults = LibDefaultsShape<
  SwitchOwnProps,
  "size" | "color" | "rounded"
>;

type SwitchMerged = MergeLibDefaults<SwitchOwnProps, SwitchLibDefaults>;

export function useSwitch(props: SwitchProps, libDefaults: SwitchLibDefaults) {
  const group = useContext(SwitchGroupContext);
  const groupedProps = useControlGroupToggle(group, props);

  const { componentProps } = splitComponentProps<
    SwitchProps,
    typeof switchBridgeKeys
  >({
    props: groupedProps,
    bridgeKeys: switchBridgeKeys,
  });

  const { merged, entry: bridgeSwitch } = useBridgeUIComponent<
    SwitchMerged,
    "Switch"
  >({
    libDefaults,
    props: componentProps,
    chrome: "FormControl",
    componentName: "Switch",
  });

  const { checked, fieldRef, isControlled, setUncontrolledChecked } =
    useControlChecked(componentProps);

  const colorTokens = useMemo(() => {
    return mergeBridgeUILayeredClasses(colorProps, bridgeSwitch?.tokens?.color);
  }, [bridgeSwitch?.tokens?.color]);

  const formControl = useFormControl(
    omit(groupedProps, ["variant"]),
    {
      error: false,
      hideErrorMessage: false,
      size: libDefaults.size ?? "sm",
    },
    {
      checked,
      colorTokens,
      color: merged.color,
      componentName: "Switch",
      variant: merged.variant,
      grouped: Boolean(group),
      groupError: group?.error,
    },
  );

  const customProps = derived(() => {
    return merged.customProps;
  });

  const inputInheritedAttrs = derived(() => {
    return omit(formControl.inputInheritedAttrs, [
      "color",
      "checked",
      "rounded",
      "defaultChecked",
    ]);
  });

  const mergedClasses = useBridgeUIMergedRegistryClasses<SwitchClasses>({
    entry: bridgeSwitch,
    props: componentProps,
  });

  const colorClasses = useMemo(() => {
    return getColorToken({
      tokens: colorTokens,
      color: merged.color,
      invalid: formControl.invalidated,
    });
  }, [colorTokens, merged.color, formControl.invalidated]);

  const sizeClasses = useMemo(() => {
    const classes = mergeBridgeUILayeredClasses(
      sizeProps,
      bridgeSwitch?.tokens?.size,
    );

    return get(classes, merged.size ?? "sm");
  }, [merged.size, bridgeSwitch?.tokens?.size]);

  const roundedClasses = useMemo(() => {
    const classes = mergeBridgeUILayeredClasses(
      roundedProps,
      bridgeSwitch?.tokens?.rounded,
    );

    return get(classes, merged.rounded ?? "full");
  }, [merged.rounded, bridgeSwitch?.tokens?.rounded]);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    // Native `readonly` does not stop the toggle; React puts `checked` back.
    if (formControl.isReadonly) {
      return;
    }

    // React reports the change even when the click is cancelled, but the browser
    // undoes it.
    if (event.nativeEvent.defaultPrevented) {
      return;
    }

    if (!isControlled) {
      setUncontrolledChecked(event.target.checked);
    }

    inputInheritedAttrs.onChange?.(event);
  };

  const inputBind = derived(() => {
    return mergePartBind(
      {
        ...customProps?.input,
        ...formControl.controlBind,
        checked,
        role: "switch",
        type: "checkbox",
        onChange: handleChange,
        "aria-readonly": formControl.isReadonly || undefined,
        "aria-describedby": joinIdRefs(
          formControl.controlBind["aria-describedby"],
          customProps?.input?.["aria-describedby"],
          inputInheritedAttrs["aria-describedby"],
        ),
      },
      omit(inputInheritedAttrs, ["aria-describedby"]),
      cn({
        "sr-only": true,
        [mergedClasses.input ?? ""]: true,
      }),
    );
  });

  const trackBind = derived(() => {
    return mergePartBind(
      customProps?.track,
      { "aria-hidden": true },
      cn({
        "block transition ease-in-out duration-100": true,
        "cursor-pointer": !formControl.isReadonly,
        [sizeClasses?.track ?? ""]: true,
        [roundedClasses ?? ""]: true,
        [colorClasses?.track ?? ""]: !checked,
        [colorClasses?.trackChecked ?? ""]: checked,
        [mergedClasses.track ?? ""]: true,
      }),
    );
  });

  const thumbBind = derived(() => {
    return mergePartBind(
      customProps?.thumb,
      { "aria-hidden": true },
      cn({
        "pointer-events-none absolute start-0.5 top-1/2 -translate-y-1/2 rounded-full shadow-sm transition ease-in-out duration-200": true,
        [sizeClasses?.thumb ?? ""]: true,
        [sizeClasses?.thumbCheckedTranslate ?? ""]: checked,
        [colorClasses?.thumb ?? ""]: true,
        [mergedClasses.thumb ?? ""]: true,
      }),
    );
  });

  const fieldBind = derived(() => {
    return mergePartBind(
      { ref: fieldRef },
      {},
      cn({
        "relative inline-flex shrink-0 select-none": true,
        "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-offset-2": true,
        [roundedClasses ?? ""]: true,
        [colorClasses?.focus ?? ""]: true,
      }),
    );
  });

  return {
    checked,
    inputBind,
    thumbBind,
    trackBind,
    fieldBind,
    formControl,
  };
}
