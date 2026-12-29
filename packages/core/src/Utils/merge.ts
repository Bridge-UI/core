// ** External Imports
import type { ClassValue } from "clsx";
import clsx from "clsx";
import {
  compact,
  find,
  flatMap,
  get,
  isNil,
  isString,
  isUndefined,
  omit,
  pick,
  reduce,
  uniq,
} from "es-toolkit/compat";
import { toMerged } from "es-toolkit/object";
import { twMerge } from "tailwind-merge";

// ** Local Imports
import type {
  BridgeUIComponentsConfig,
  BridgeUIDefaultColor,
  BridgeUIFormDefaults,
} from "@/Config/types";
import type { ClassPropKey, MergePartBind } from "@/Utils/types";

/**
 * Merges class values into a single string of class names.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Reads a color token map. Uses the `error` palette when `invalid` is true.
 */
export function getColorToken<T>({
  color,
  tokens,
  invalid = false,
  fallback = "primary",
}: {
  color?: string;
  fallback?: string;
  invalid?: boolean;
  tokens: T;
}) {
  return get(tokens, invalid ? "error" : (color ?? fallback));
}

/**
 * Registry keys that receive `global.formDefaults` (`size` / `rounded`).
 */
export const BRIDGE_UI_FORM_COMPONENT_NAMES = [
  "Radio",
  "Rating",
  "Select",
  "Slider",
  "Switch",
  "Checkbox",
  "OtpField",
  "Textarea",
  "BaseField",
  "DateField",
  "FormField",
  "TextField",
  "TimeField",
  "ColorField",
  "FileUpload",
  "FormControl",
  "NumberField",
  "Autocomplete",
  "StepperField",
  "DateTimeField",
  "PasswordField",
  "DateRangeField",
  "RichTextEditor",
  "TimeRangeField",
  "DateTimeRangeField",
] as const satisfies ReadonlyArray<keyof BridgeUIComponentsConfig>;

/**
 * Form controls that receive `formDefaults.size` but not `rounded`.
 * Radio / Switch keep a shape-driven pill. BaseField, FormControl, and Rating
 * have no `rounded` prop.
 */
export const BRIDGE_UI_FORM_SHAPE_ROUNDED_NAMES = [
  "Radio",
  "Rating",
  "Switch",
  "BaseField",
  "FormControl",
] as const satisfies ReadonlyArray<
  (typeof BRIDGE_UI_FORM_COMPONENT_NAMES)[number]
>;

/**
 * Registry keys that receive `global.defaultColor` on `color`.
 * Divider, Tooltip, Text, and Heading are omitted: their defaults are neutral, not accents.
 */
export const BRIDGE_UI_COLOR_COMPONENT_NAMES = [
  "Link",
  "Tabs",
  "Alert",
  "Badge",
  "Radio",
  "Avatar",
  "Button",
  "Rating",
  "Select",
  "Slider",
  "Switch",
  "Listbox",
  "Spinner",
  "Stepper",
  "Calendar",
  "Checkbox",
  "OtpField",
  "Progress",
  "Snackbar",
  "Textarea",
  "Accordion",
  "DateField",
  "FormField",
  "TextField",
  "TimeField",
  "TimePanel",
  "ColorField",
  "DatePicker",
  "FileUpload",
  "Pagination",
  "TimePicker",
  "ButtonGroup",
  "ColorPicker",
  "NumberField",
  "ToggleGroup",
  "ActionFooter",
  "Autocomplete",
  "StepperField",
  "DateTimeField",
  "PasswordField",
  "DateRangeField",
  "DateTimePicker",
  "RichTextEditor",
  "TimeRangeField",
  "DateRangePicker",
  "TimeRangePicker",
  "DateTimeRangeField",
  "DateTimeRangePicker",
] as const satisfies ReadonlyArray<keyof BridgeUIComponentsConfig>;

/**
 * Returns `{ color: defaultColor }` when `componentName` (or its `chromeName`)
 * is listed in {@link BRIDGE_UI_COLOR_COMPONENT_NAMES}.
 */
export function resolveBridgeUIDefaultColor({
  chromeName,
  defaultColor,
  componentName,
}: {
  chromeName?: keyof BridgeUIComponentsConfig;
  componentName?: keyof BridgeUIComponentsConfig;
  defaultColor?: BridgeUIDefaultColor;
}): undefined | { color: BridgeUIDefaultColor } {
  if (isNil(defaultColor) || isNil(componentName)) {
    return undefined;
  }

  const colorName = find([componentName, chromeName], (name) => {
    return (
      !isNil(name) &&
      (BRIDGE_UI_COLOR_COMPONENT_NAMES as ReadonlyArray<string>).includes(name)
    );
  });

  if (isNil(colorName)) {
    return undefined;
  }

  return { color: defaultColor };
}

/**
 * Reads `defaultProps[prop]` from the public registry entry, then `chromeName`.
 */
export function getBridgeUIRegistryDefaultProp<T>({
  prop,
  chromeName,
  components,
  componentName,
}: {
  chromeName?: keyof BridgeUIComponentsConfig;
  componentName?: keyof BridgeUIComponentsConfig;
  components: null | undefined | BridgeUIComponentsConfig;
  prop: string;
}): T | undefined {
  if (isNil(componentName) || isNil(components)) {
    return undefined;
  }

  const fromPublic = get(components, [componentName, "defaultProps", prop]) as
    T | undefined;

  if (!isUndefined(fromPublic)) {
    return fromPublic;
  }

  if (isNil(chromeName)) {
    return undefined;
  }

  return get(components, [chromeName, "defaultProps", prop]) as T | undefined;
}

/**
 * Fills the props the instance left out with the registry `defaultProps` of the
 * component. Only `bridgeKeys` are read, so the defaults of the chrome (`size`,
 * `color`, …) stay with the component that renders it.
 */
export function applyBridgeUIRegistryDefaults<P extends object>({
  props,
  bridgeKeys,
  components,
  componentName,
}: {
  bridgeKeys: ReadonlyArray<keyof P>;
  componentName: keyof BridgeUIComponentsConfig;
  components: null | undefined | BridgeUIComponentsConfig;
  props: P;
}): P {
  const resolved = { ...props };

  for (const key of bridgeKeys) {
    if (isUndefined(resolved[key])) {
      const value = getBridgeUIRegistryDefaultProp<P[keyof P]>({
        components,
        componentName,
        prop: String(key),
      });

      if (!isUndefined(value)) {
        resolved[key] = value;
      }
    }
  }

  return resolved;
}

/**
 * Props that must not be deep-merged (`toMerged` / `es-toolkit`).
 * React nodes, DOM nodes, and refs can be plain objects with cycles
 * (e.g. fiber `_owner`) and would throw RangeError on merge.
 */
const BRIDGE_UI_NON_MERGEABLE_PROP_KEYS = [
  "slots",
  "anchorEl",
  "children",
  "teleportTo",
] as const;

/**
 * Picks density defaults from `formDefaults` when `componentName` is a form control.
 * Radio / Switch / BaseField / FormControl / Rating omit `rounded`.
 * Components not listed qualify through a form `chromeName` (`FormField`,
 * `BaseField`, `FormControl`) and follow that chrome's `rounded` rule.
 */
export function resolveBridgeUIFormDefaults<
  K extends keyof BridgeUIComponentsConfig,
>({
  chromeName,
  formDefaults,
  componentName,
}: {
  chromeName?: keyof BridgeUIComponentsConfig;
  componentName?: K;
  formDefaults?: BridgeUIFormDefaults;
}): undefined | BridgeUIFormDefaults {
  if (isNil(formDefaults) || isNil(componentName)) {
    return undefined;
  }

  const formName = find([componentName, chromeName], (name) => {
    return (
      !isNil(name) &&
      (BRIDGE_UI_FORM_COMPONENT_NAMES as ReadonlyArray<string>).includes(name)
    );
  });

  if (isNil(formName)) {
    return undefined;
  }

  if (
    (BRIDGE_UI_FORM_SHAPE_ROUNDED_NAMES as ReadonlyArray<string>).includes(
      formName,
    )
  ) {
    return pick(formDefaults, ["size"]);
  }

  return pick(formDefaults, ["size", "rounded"]);
}

/**
 * Converts a string or object to a record of strings.
 */
function toBridgeProps<K extends ClassPropKey>(
  classKey: K,
  value: object | string | undefined,
): Record<string, unknown> {
  if (isString(value)) {
    return { [classKey]: value };
  }

  return (value ?? {}) as Record<string, unknown>;
}

/**
 * Resizes an autosize `<textarea>` to fit its content (`scrollHeight`).
 */
export function adjustAutosizeTextareaHeight(
  element: HTMLTextAreaElement,
): void {
  element.style.height = "auto";
  element.style.lineHeight = "";
  element.style.height = `${element.scrollHeight}px`;
}

/**
 * Joins space-separated ID reference lists (`aria-describedby`, …) in order,
 * dropping empty tokens and duplicates. Returns `undefined` when nothing is left.
 */
export function joinIdRefs(
  ...lists: (null | string | undefined)[]
): string | undefined {
  const ids = uniq(
    compact(
      flatMap(lists, (list) => {
        return (list ?? "").split(/\s+/);
      }),
    ),
  );

  return ids.length > 0 ? ids.join(" ") : undefined;
}

/**
 * Merges `partProps`, `inheritedAttrs`, and `bridgeProps` (package).
 * Later layers override; `class` / `className` merged via `cn`.
 */
export function createMergePartBind<const K extends ClassPropKey>(classKey: K) {
  return function mergePartBind<
    Bridge extends object,
    Part extends object | undefined = undefined,
    Inherited extends object | undefined = undefined,
  >(
    partProps: Part,
    inheritedAttrs: Inherited,
    bridgeProps: Bridge | string,
  ): MergePartBind<Bridge, K, Part, Inherited> {
    const bridge = toBridgeProps(classKey, bridgeProps);

    const bridgeClass = get(bridge, classKey) as string | undefined;

    const partClass = get(partProps, classKey) as string | undefined;

    const inheritedClass = get(inheritedAttrs, classKey) as string | undefined;

    return {
      ...bridge,
      ...(inheritedAttrs ?? {}),
      ...(partProps ?? {}),
      [classKey]: cn(bridgeClass, inheritedClass, partClass),
    } as MergePartBind<Bridge, K, Part, Inherited>;
  };
}

/**
 * Merges class maps from the Bridge registry and the instance (later layers
 * override earlier ones). Typical use: `registry.classes` then `props.classes`.
 */
export function mergeBridgeUILayeredClasses<C extends object>(
  ...layers: Array<undefined | Partial<C>>
): Partial<C> {
  return reduce(
    layers,
    (acc, layer) => {
      if (isNil(layer)) {
        return acc;
      }

      return toMerged(acc, layer);
    },
    {} as Partial<C>,
  );
}

/**
 * Package defaults for {@link createMergeNestedComponentProps}.
 * Top-level attrs (e.g. `class` / `className`) merge via `mergePartBind`.
 */
export type NestedComponentDefaults<
  P extends {
    classes?: object;
    customProps?: object;
  },
> = Partial<Omit<P, "classes" | "customProps">> & {
  /**
   * Vue root class string (merged via `mergePartBind`).
   */
  class?: string;

  classes?: Partial<NonNullable<P["classes"]>>;

  /**
   * React root class string (merged via `mergePartBind`).
   */
  className?: string;
  customProps?: {
    [K in keyof NonNullable<P["customProps"]>]?: object;
  };
};

/**
 * `mergePartBind` callable used by {@link createMergeNestedComponentProps}.
 */
export type MergePartBindLike = (
  partProps: object | undefined,
  inheritedAttrs: object | undefined,
  bridgeProps: object | string,
) => object;

/**
 * Creates a helper that merges consumer nested-component props with package
 * defaults. `classes` keys use `cn`; `customProps` parts and top-level attrs
 * use `mergePartBind` (consumer wins).
 */
export function createMergeNestedComponentProps(
  mergePartBind: MergePartBindLike,
) {
  return function mergeNestedComponentProps<
    P extends {
      classes?: object;
      customProps?: object;
    },
  >(
    userProps: undefined | Partial<P>,
    defaults: NestedComponentDefaults<P> = {},
  ): Partial<P> {
    const {
      classes: defaultClasses,
      customProps: defaultCustom,
      ...defaultAttrs
    } = defaults;

    const {
      classes: userClasses,
      customProps: userCustom,
      ...userAttrs
    } = (userProps ?? {}) as Partial<P> & {
      classes?: Record<string, string | undefined>;
      customProps?: Record<string, object | undefined>;
    };

    const hasDefaultAttrs = Object.keys(defaultAttrs).length > 0;

    const result = (
      hasDefaultAttrs
        ? mergePartBind(userAttrs, {}, defaultAttrs as object)
        : { ...userAttrs }
    ) as Partial<P>;

    if (!isNil(defaultClasses)) {
      const classesRecord = (userClasses ?? {}) as Record<
        string,
        string | undefined
      >;

      const mergedClasses = { ...classesRecord } as NonNullable<P["classes"]>;

      for (const [key, value] of Object.entries(defaultClasses)) {
        (mergedClasses as Record<string, string | undefined>)[key] = cn(
          value as string | undefined,
          classesRecord[key],
        );
      }

      result.classes = mergedClasses;
    } else if (!isNil(userClasses)) {
      result.classes = userClasses as P["classes"];
    }

    if (!isNil(defaultCustom)) {
      const customRecord = (userCustom ?? {}) as Record<
        string,
        object | undefined
      >;

      const mergedCustom = { ...customRecord } as NonNullable<P["customProps"]>;

      for (const [key, value] of Object.entries(defaultCustom)) {
        (mergedCustom as Record<string, object>)[key] = mergePartBind(
          customRecord[key],
          {},
          value as object,
        );
      }

      result.customProps = mergedCustom;
    } else if (!isNil(userCustom)) {
      result.customProps = userCustom as P["customProps"];
    }

    return result;
  };
}

/**
 * Merges props with Bridge UI defaults and registry defaults.
 *
 * Order (later wins): `libDefaults` → `defaultColor` (colorable components
 * only) → `formDefaults` (form components only) → chrome registry
 * `defaultProps` (`chromeName`) → public registry `defaultProps` → instance
 * `props`.
 */
export function mergePropsWithBridgeUIDefaults<
  P extends object,
  K extends keyof BridgeUIComponentsConfig = keyof BridgeUIComponentsConfig,
>({
  props,
  chromeName,
  components,
  libDefaults,
  defaultColor,
  formDefaults,
  componentName,
}: {
  chromeName?: keyof BridgeUIComponentsConfig;
  componentName?: K;
  components: null | undefined | BridgeUIComponentsConfig;
  defaultColor?: BridgeUIDefaultColor;
  formDefaults?: BridgeUIFormDefaults;
  libDefaults?: Partial<P>;
  props: P;
}): P {
  const fromChrome = chromeName
    ? (get(components, [chromeName, "defaultProps"]) as undefined | Partial<P>)
    : undefined;

  const fromRegistry = componentName
    ? (get(components, [componentName, "defaultProps"]) as
        undefined | Partial<P>)
    : undefined;

  const fromFormDefaults = resolveBridgeUIFormDefaults({
    chromeName,
    formDefaults,
    componentName,
  }) as undefined | Partial<P>;

  const fromDefaultColor = resolveBridgeUIDefaultColor({
    chromeName,
    defaultColor,
    componentName,
  }) as undefined | Partial<P>;

  const omitNonMergeable = (value: undefined | Partial<P>) => {
    return omit(value ?? {}, [
      ...BRIDGE_UI_NON_MERGEABLE_PROP_KEYS,
    ]) as Partial<P>;
  };

  const merged = mergeBridgeUILayeredClasses<P>(
    omitNonMergeable(libDefaults),
    fromDefaultColor,
    omitNonMergeable(fromFormDefaults),
    omitNonMergeable(fromChrome),
    omitNonMergeable(fromRegistry),
    omitNonMergeable(props),
  );

  return {
    ...merged,
    ...pick(libDefaults ?? {}, [...BRIDGE_UI_NON_MERGEABLE_PROP_KEYS]),
    ...pick(fromFormDefaults ?? {}, [...BRIDGE_UI_NON_MERGEABLE_PROP_KEYS]),
    ...pick(fromChrome ?? {}, [...BRIDGE_UI_NON_MERGEABLE_PROP_KEYS]),
    ...pick(fromRegistry ?? {}, [...BRIDGE_UI_NON_MERGEABLE_PROP_KEYS]),
    ...pick(props, [...BRIDGE_UI_NON_MERGEABLE_PROP_KEYS]),
  } as P;
}

/**
 * Splits `props` into Bridge keys (`componentProps`) and the rest (`inheritedAttrs`).
 */
export function splitComponentProps<
  P extends object,
  const BridgeKeys extends ReadonlyArray<keyof P>,
>({
  props,
  bridgeKeys,
}: {
  bridgeKeys: BridgeKeys;
  props: P;
}): {
  componentProps: Pick<P, BridgeKeys[number]>;
  inheritedAttrs: Omit<P, BridgeKeys[number]>;
} {
  const list = compact(bridgeKeys);

  return {
    componentProps: pick(props, list),
    inheritedAttrs: omit(props, list),
  };
}
