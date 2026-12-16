// ** External Imports
import { get, isNil, omit } from "es-toolkit/compat";
import type { ChangeEvent } from "react";
import { useContext, useEffect, useMemo, useRef, useState } from "react";

// ** Core Imports
import { resolveIconSource } from "@bridge-ui/core/Adapters";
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
import type { IconElement } from "@/Adapters/Icon";
import { useIconAdapter } from "@/Adapters/Icon";
import type {
  CheckboxClasses,
  CheckboxOwnProps,
  CheckboxProps,
} from "@/Components/Checkbox/checkbox.types";
import { CheckboxGroupContext } from "@/Components/FormControl/controlGroup.context";
import { useControlGroupToggle } from "@/Components/FormControl/hooks/useControlGroupToggle";
import { useFormControl } from "@/Components/FormControl/hooks/useFormControl";
import {
  derived,
  mergePartBind,
  useBridgeUIComponent,
  useBridgeUIMergedRegistryClasses,
} from "@/Utils";

const checkboxBridgeKeys = [
  "size",
  "color",
  "checked",
  "classes",
  "rounded",
  "variant",
  "customProps",
  "indeterminate",
  "defaultChecked",
] as const satisfies readonly (keyof CheckboxProps)[];

type CheckboxLibDefaults = LibDefaultsShape<
  CheckboxOwnProps,
  "size" | "color" | "rounded"
>;

type CheckboxMerged = MergeLibDefaults<CheckboxOwnProps, CheckboxLibDefaults>;

export function useCheckbox(
  props: CheckboxProps,
  libDefaults: CheckboxLibDefaults,
) {
  const group = useContext(CheckboxGroupContext);
  const iconAdapter = useIconAdapter();
  const groupedProps = useControlGroupToggle(group, props);

  const { componentProps } = splitComponentProps<
    CheckboxProps,
    typeof checkboxBridgeKeys
  >({
    props: groupedProps,
    bridgeKeys: checkboxBridgeKeys,
  });

  const { merged, entry: bridgeCheckbox } = useBridgeUIComponent<
    CheckboxMerged,
    "Checkbox"
  >({
    libDefaults,
    props: componentProps,
    chrome: "FormControl",
    componentName: "Checkbox",
  });

  const formControl = useFormControl(
    omit(groupedProps, ["variant"]),
    {
      error: false,
      hideErrorMessage: false,
      size: libDefaults.size ?? "sm",
    },
    {
      variant: merged.variant,
      groupError: group?.error,
      componentName: "Checkbox",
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
      "indeterminate",
      "defaultChecked",
    ]);
  });

  const mergedClasses = useBridgeUIMergedRegistryClasses<CheckboxClasses>({
    props: componentProps,
    entry: bridgeCheckbox,
  });

  const inputRef = useRef<HTMLInputElement>(null);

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
      bridgeCheckbox?.tokens?.color,
    );

    return getColorToken({
      tokens: classes,
      color: merged.color,
      invalid: formControl.invalidated,
    });
  }, [formControl.invalidated, merged.color, bridgeCheckbox?.tokens?.color]);

  const sizeClasses = useMemo(() => {
    const classes = mergeBridgeUILayeredClasses(
      sizeProps,
      bridgeCheckbox?.tokens?.size,
    );

    return get(classes, merged.size ?? "sm");
  }, [merged.size, bridgeCheckbox?.tokens?.size]);

  const roundedClasses = useMemo(() => {
    const classes = mergeBridgeUILayeredClasses(
      roundedProps,
      bridgeCheckbox?.tokens?.rounded,
    );

    return get(classes, merged.rounded ?? "sm");
  }, [merged.rounded, bridgeCheckbox?.tokens?.rounded]);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.indeterminate = Boolean(merged.indeterminate);
    }
  }, [checked, merged.indeterminate]);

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
        ref: inputRef,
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

  const controlBind = derived(() => {
    return mergePartBind(
      customProps?.control,
      {
        "aria-hidden": true,
      },
      cn({
        "inline-flex shrink-0 items-center justify-center border shadow-sm transition ease-in-out duration-100": true,
        "pointer-events-none": true,
        [sizeClasses ?? ""]: true,
        [roundedClasses ?? ""]: true,
        [colorClasses?.base ?? ""]: !checked,
        [colorClasses?.checked ?? ""]: checked,
        "focus-visible:outline-none": true,
        [mergedClasses.control ?? ""]: true,
      }),
    );
  });

  const iconBind = derived(() => {
    return mergePartBind(
      customProps?.icon,
      {},
      cn({
        [colorClasses?.icon ?? "text-white"]: true,
        [mergedClasses.icon ?? ""]: true,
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
        [colorClasses?.focus ?? ""]: true,
      }),
    );
  });

  return {
    checked,
    iconBind,
    fieldBind,
    inputBind,
    formControl,
    controlBind,
    isCard: formControl.isCard,
    CheckIcon: resolveIconSource<IconElement>("check", iconAdapter)!,
  };
}
