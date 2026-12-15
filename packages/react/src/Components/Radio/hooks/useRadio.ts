// ** External Imports
import { get, isNil, omit } from "es-toolkit/compat";
import type { ChangeEvent } from "react";
import { useMemo, useState } from "react";

// ** Core Imports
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
import { useFormControl } from "@/Components/FormControl/hooks/useFormControl";
import type {
  RadioClasses,
  RadioOwnProps,
  RadioProps,
} from "@/Components/Radio/radio.types";
import {
  derived,
  mergePartBind,
  useBridgeUIComponent,
  useBridgeUIMergedRegistryClasses,
} from "@/Utils";

const radioBridgeKeys = [
  "size",
  "color",
  "value",
  "checked",
  "classes",
  "rounded",
  "variant",
  "customProps",
  "defaultChecked",
] as const satisfies readonly (keyof RadioProps)[];

type RadioLibDefaults = LibDefaultsShape<
  RadioOwnProps,
  "size" | "color" | "rounded"
>;

type RadioMerged = MergeLibDefaults<RadioOwnProps, RadioLibDefaults>;

export function useRadio(props: RadioProps, libDefaults: RadioLibDefaults) {
  const { componentProps } = splitComponentProps<
    RadioProps,
    typeof radioBridgeKeys
  >({
    props,
    bridgeKeys: radioBridgeKeys,
  });

  const { merged, entry: bridgeRadio } = useBridgeUIComponent<
    RadioMerged,
    "Radio"
  >({
    libDefaults,
    props: componentProps,
    chrome: "FormControl",
    componentName: "Radio",
  });

  const formControl = useFormControl(
    omit(props, ["variant"]),
    {
      error: false,
      hideErrorMessage: false,
      size: libDefaults.size ?? "sm",
    },
    {
      componentName: "Radio",
      variant: merged.variant,
    },
  );

  const customProps = derived(() => {
    return merged.customProps;
  });

  const inputInheritedAttrs = derived(() => {
    return omit(formControl.inputInheritedAttrs, [
      "color",
      "value",
      "checked",
      "rounded",
      "defaultChecked",
    ]);
  });

  const mergedClasses = useBridgeUIMergedRegistryClasses<RadioClasses>({
    entry: bridgeRadio,
    props: componentProps,
  });

  const [uncontrolledChecked, setUncontrolledChecked] = useState(() => {
    return Boolean(componentProps.defaultChecked);
  });

  const isControlled = derived(() => {
    return !isNil(componentProps.checked);
  });

  const checked = derived(() => {
    if (isControlled) {
      return Boolean(merged.checked);
    }

    return uncontrolledChecked;
  });

  const colorClasses = useMemo(() => {
    const classes = mergeBridgeUILayeredClasses(
      colorProps,
      bridgeRadio?.tokens?.color,
    );

    return getColorToken({
      tokens: classes,
      color: merged.color,
      invalid: formControl.invalidated,
    });
  }, [formControl.invalidated, merged.color, bridgeRadio?.tokens?.color]);

  const sizeClasses = useMemo(() => {
    const classes = mergeBridgeUILayeredClasses(
      sizeProps,
      bridgeRadio?.tokens?.size,
    );

    return get(classes, merged.size ?? "sm");
  }, [merged.size, bridgeRadio?.tokens?.size]);

  const roundedClasses = useMemo(() => {
    const classes = mergeBridgeUILayeredClasses(
      roundedProps,
      bridgeRadio?.tokens?.rounded,
    );

    return get(classes, merged.rounded ?? "full");
  }, [merged.rounded, bridgeRadio?.tokens?.rounded]);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    // Native `readonly` does not stop the toggle; React puts `checked` back.
    if (formControl.isReadonly) {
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
        type: "radio",
        value: merged.value,
        onChange: handleChange,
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

  const controlBind = derived(() => {
    return mergePartBind(
      customProps?.control,
      { "aria-hidden": true },
      cn({
        "inline-flex shrink-0 items-center justify-center border shadow-sm transition ease-in-out duration-100": true,
        "pointer-events-none": true,
        [sizeClasses ?? ""]: true,
        [roundedClasses ?? ""]: true,
        [colorClasses?.base ?? ""]: !checked,
        [colorClasses?.checked ?? ""]: checked,
        [mergedClasses.control ?? ""]: true,
      }),
    );
  });

  const dotBind = derived(() => {
    return mergePartBind(
      customProps?.dot,
      {},
      cn({
        "rounded-full transition-transform duration-100": true,
        [colorClasses?.dot ?? "bg-white"]: true,
        "scale-0": !checked,
        "scale-100": checked,
        "h-[42%] w-[42%]": true,
        [mergedClasses.dot ?? ""]: true,
      }),
    );
  });

  const fieldBind = derived(() => {
    return mergePartBind(
      {},
      {},
      cn({
        "relative inline-flex shrink-0 items-center": true,
        "cursor-pointer": !formControl.isReadonly,
        "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-offset-2": true,
        [roundedClasses ?? ""]: true,
        [colorClasses?.focus ?? ""]: true,
      }),
    );
  });

  return {
    checked,
    dotBind,
    fieldBind,
    inputBind,
    formControl,
    controlBind,
    isCard: formControl.isCard,
  };
}
