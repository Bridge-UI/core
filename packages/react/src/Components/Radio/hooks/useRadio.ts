// ** External Imports
import { get, isNull, isUndefined, omit } from "es-toolkit/compat";
import type { ChangeEvent } from "react";
import { useContext, useEffect, useMemo } from "react";

// ** Core Imports
import {
  inheritControlGroupProps,
  selectValuesEqual,
} from "@bridge-ui/core/Domain";
import { observeRadioDeselect } from "@bridge-ui/core/Runtime";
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
import { RadioGroupContext } from "@/Components/FormControl/controlGroup.context";
import { useControlChecked } from "@/Components/FormControl/hooks/useControlChecked";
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
  const group = useContext(RadioGroupContext);

  const groupedProps = derived((): RadioProps => {
    if (isNull(group)) {
      return props;
    }

    const { value } = props;
    const inheritedProps = inheritControlGroupProps(props, group);

    if (isUndefined(value)) {
      return inheritedProps;
    }

    return {
      ...inheritedProps,
      name: group.name,
      checked: !isNull(group.value) && selectValuesEqual(group.value, value),
      onChange: (event) => {
        props.onChange?.(event);

        if (!props.disabled) {
          group.onSelect(value);
        }
      },
    };
  });

  const { componentProps } = splitComponentProps<
    RadioProps,
    typeof radioBridgeKeys
  >({
    props: groupedProps,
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

  const { checked, fieldRef, isControlled, setUncontrolledChecked } =
    useControlChecked(componentProps);

  const colorTokens = useMemo(() => {
    return mergeBridgeUILayeredClasses(colorProps, bridgeRadio?.tokens?.color);
  }, [bridgeRadio?.tokens?.color]);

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
      componentName: "Radio",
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

  useEffect(() => {
    const input = fieldRef.current?.querySelector("input");

    if (!input || !checked || isControlled) {
      return;
    }

    // React restores the checked state during the click, so the browser fires no
    // `change`.
    return observeRadioDeselect(
      input,
      (selected) => {
        setUncontrolledChecked(false);

        // The selected radio may reject the change or cancel the click.
        setTimeout(() => {
          if (!selected.checked) {
            setUncontrolledChecked(true);
          }
        });
      },
      "click",
    );
  }, [checked, isControlled]);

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
      { ref: fieldRef },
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
  };
}
