// ** Local Imports
import type { DateAdapter } from "@/Adapters/date";
import type { I18nAdapter } from "@/Adapters/i18n";
import type { IconAdapter, SemanticIconName } from "@/Adapters/icon";
import type {
  ChartCurve,
  ChartOrientation,
  ChartStep,
} from "@/Domain/chartCartesian";
import type {
  ChartFunnelAlign,
  ChartFunnelSort,
  ChartLabelPosition,
  ChartPieRose,
  ChartPieVariant,
} from "@/Domain/chartPart";
import type { ControlGroupVariant } from "@/Domain/controlGroup";
import type { QrCodeErrorLevel } from "@/Domain/qrCode";
import type { RichTextTool } from "@/Domain/richText";
import type {
  AccordionColor,
  AccordionColorItem,
  AccordionSize,
  AccordionSizeItem,
  AccordionVariant,
  AccordionVariantItem,
} from "@/Tokens/Accordion";
import type {
  AlertColor,
  AlertColorItem,
  AlertPadding,
  AlertPaddingItem,
  AlertRounded,
  AlertShadow,
  AlertVariant,
} from "@/Tokens/Alert";
import type {
  AvatarColor,
  AvatarColorItem,
  AvatarIconSizeItem,
  AvatarRounded,
  AvatarSize,
} from "@/Tokens/Avatar";
import type {
  BadgeColor,
  BadgeColorItem,
  BadgeDensity,
  BadgeRounded,
  BadgeSize,
  BadgeVariant,
} from "@/Tokens/Badge";
import type { BaseFieldSize, BaseFieldSizeItem } from "@/Tokens/BaseField";
import type { BreadcrumbSize, BreadcrumbSizeItem } from "@/Tokens/Breadcrumb";
import type {
  ButtonColor,
  ButtonColorItem,
  ButtonDensity,
  ButtonRounded,
  ButtonSize,
  ButtonVariant,
} from "@/Tokens/Button";
import type {
  ButtonGroupOrientation,
  ButtonGroupOrientationItem,
} from "@/Tokens/ButtonGroup";
import type {
  CalendarColor,
  CalendarColorItem,
  CalendarDay,
  CalendarRounded,
} from "@/Tokens/Calendar";
import type {
  CardPadding,
  CardPaddingItem,
  CardRounded,
  CardRoundedItem,
  CardShadow,
  CardVariant,
  CardVariantItem,
} from "@/Tokens/Card";
import type { CarouselSize, CarouselSizeItem } from "@/Tokens/Carousel";
import type {
  ChartColorItem,
  ChartSize,
  ChartSizeItem,
  ChartTheme,
} from "@/Tokens/Chart";
import type {
  CheckboxColor,
  CheckboxColorItem,
  CheckboxRounded,
  CheckboxSize,
} from "@/Tokens/Checkbox";
import type { ChipSize, ChipSizeItem } from "@/Tokens/Chip";
import type {
  ColorPickerRounded,
  ColorPickerSizeItem,
} from "@/Tokens/ColorPicker";
import type { DividerColor, DividerOrientation } from "@/Tokens/Divider";
import type {
  DrawerBlur,
  DrawerPlacement,
  DrawerSize,
  DrawerSizeItem,
  DrawerTransition,
  DrawerTransitionLayer,
} from "@/Tokens/Drawer";
import type {
  EmptyStateAlign,
  EmptyStateSize,
  EmptyStateSizeItem,
} from "@/Tokens/EmptyState";
import type {
  FileUploadColor,
  FileUploadColorItem,
  FileUploadOrientation,
  FileUploadOrientationItem,
  FileUploadRounded,
  FileUploadSize,
  FileUploadSizeItem,
  FileUploadStateItem,
  FileUploadVariant,
  FileUploadVariantItem,
} from "@/Tokens/FileUpload";
import type {
  FormFieldColor,
  FormFieldColorItem,
  FormFieldRounded,
  FormFieldSize,
  FormFieldSizeItem,
  FormFieldVariant,
  FormFieldVariantItem,
} from "@/Tokens/FormField";
import type { HeadingLevel } from "@/Tokens/Heading";
import type { IconSize } from "@/Tokens/Icon";
import type { LabelSize } from "@/Tokens/Label";
import type {
  LinkColor,
  LinkColorItem,
  LinkSize,
  LinkUnderline,
} from "@/Tokens/Link";
import type { ListSize, ListSizeItem } from "@/Tokens/List";
import type {
  ListboxColor,
  ListboxColorItem,
  ListboxRounded,
  ListboxSize,
  ListboxSizeItem,
} from "@/Tokens/Listbox";
import type { MenuRounded, MenuShadow } from "@/Tokens/Menu";
import type {
  ModalAlign,
  ModalBlur,
  ModalSize,
  ModalStackEffect,
  ModalTransition,
  ModalTransitionLayer,
} from "@/Tokens/Modal";
import type {
  OtpFieldColor,
  OtpFieldColorItem,
  OtpFieldRounded,
  OtpFieldRoundedItem,
  OtpFieldSize,
  OtpFieldSizeItem,
  OtpFieldVariant,
  OtpFieldVariantItem,
} from "@/Tokens/OtpField";
import type {
  PaginationColor,
  PaginationColorItem,
  PaginationRounded,
  PaginationRoundedItem,
  PaginationSize,
  PaginationSizeItem,
  PaginationVariant,
  PaginationVariantItem,
} from "@/Tokens/Pagination";
import type { PopoverRounded, PopoverShadow } from "@/Tokens/Popover";
import type {
  ProgressColor,
  ProgressColorItem,
  ProgressRounded,
  ProgressSize,
  ProgressVariant,
} from "@/Tokens/Progress";
import type { QrCodeRounded } from "@/Tokens/QrCode";
import type {
  RadioColor,
  RadioColorItem,
  RadioRounded,
  RadioSize,
} from "@/Tokens/Radio";
import type { RatingColor, RatingColorItem, RatingSize } from "@/Tokens/Rating";
import type {
  ResizableOrientation,
  ResizableOrientationItem,
} from "@/Tokens/Resizable";
import type { RichTextEditorSizeItem } from "@/Tokens/RichTextEditor";
import type {
  SidebarCollapsible,
  SidebarCollapsibleItem,
  SidebarSide,
  SidebarVariant,
  SidebarVariantItem,
  SidebarWidth,
} from "@/Tokens/Sidebar";
import type { SkeletonRounded } from "@/Tokens/Skeleton";
import type {
  SliderColor,
  SliderColorItem,
  SliderRounded,
  SliderSize,
  SliderSizeItem,
} from "@/Tokens/Slider";
import type {
  SnackbarColor,
  SnackbarColorItem,
  SnackbarPadding,
  SnackbarPaddingItem,
  SnackbarPosition,
  SnackbarRounded,
  SnackbarRoundedItem,
  SnackbarTransition,
} from "@/Tokens/Snackbar";
import type {
  SpinnerColor,
  SpinnerColorItem,
  SpinnerSize,
  SpinnerVariant,
} from "@/Tokens/Spinner";
import type {
  StepperColor,
  StepperColorItem,
  StepperOrientation,
  StepperOrientationItem,
  StepperSize,
  StepperSizeItem,
} from "@/Tokens/Stepper";
import type {
  StepperFieldControlVariant,
  StepperFieldControlVariantItem,
} from "@/Tokens/StepperField";
import type {
  SwitchColor,
  SwitchColorItem,
  SwitchRounded,
  SwitchSize,
} from "@/Tokens/Switch";
import type {
  TableAlignItem,
  TableRounded,
  TableRoundedItem,
  TableSize,
  TableSizeItem,
  TableVariant,
  TableVariantItem,
} from "@/Tokens/Table";
import type {
  TabsColor,
  TabsColorItem,
  TabsOrientation,
  TabsOrientationItem,
  TabsSize,
  TabsSizeItem,
  TabsVariant,
  TabsVariantItem,
} from "@/Tokens/Tabs";
import type {
  TextColor,
  TextSize,
  TextVariant,
  TextWeight,
} from "@/Tokens/Text";
import type { TextareaResize } from "@/Tokens/Textarea";
import type { TimeColor, TimeColorItem, TimeRounded } from "@/Tokens/Time";
import type {
  ToggleGroupColor,
  ToggleGroupColorItem,
  ToggleGroupOrientation,
  ToggleGroupOrientationItem,
  ToggleGroupRounded,
  ToggleGroupRoundedItem,
  ToggleGroupSize,
  ToggleGroupSizeItem,
  ToggleGroupVariant,
  ToggleGroupVariantItem,
} from "@/Tokens/ToggleGroup";
import type {
  TooltipColor,
  TooltipColorItem,
  TooltipRounded,
  TooltipSize,
  TooltipSizeItem,
} from "@/Tokens/Tooltip";
import type { Overwrite } from "@/Utils/types";

export type Direction = "ltr" | "rtl";

/**
 * Shared density defaults for form controls (`size` / `rounded` token keys).
 * Keys follow the canonical FormField scales (`2xs`…`2xl`, `none`/`xs`…`4xl`/`full`),
 * which form controls share after token alignment.
 * Applied when merging props for form registry components only.
 * Radio and Switch ignore `rounded` (shape-driven `full` stays from lib / registry).
 * BaseField, FormControl, and Rating have no `rounded` prop.
 */
export interface BridgeUIFormDefaults {
  /**
   * Default `rounded` token key for form controls.
   * Not applied to Radio, Switch, BaseField, FormControl, or Rating.
   *
   * @default undefined
   */
  rounded?: keyof FormFieldRounded;

  /**
   * Default `size` token key for form controls (`2xs` … `2xl`).
   *
   * @default undefined
   */
  size?: keyof FormFieldSize;
}

/**
 * Color token key accepted by `global.defaultColor` — present in every palette
 * that receives it (`primary`, `secondary`, `dark`, `black`, …).
 */
export type BridgeUIDefaultColor =
  | "dark"
  | "info"
  | "black"
  | "error"
  | "primary"
  | "success"
  | "warning"
  | "secondary";

export interface BridgeUIGlobal {
  /**
   * Global breakpoint CSS length overrides for `useBreakpoint`.
   *
   * @default {}
   */
  breakpoints: Record<string, string>;

  /**
   * Date adapter used by calendars and pickers (`format`, `parse`, calendar math).
   * When omitted, each provider creates its own native `Date` adapter.
   * Ready adapters ship from `@bridge-ui/adapters/{react,vue}/*`
   * (`date-dayjs`, `date-date-fns`, `date-luxon`, `date-moment`). Install the matching
   * date library next to `@bridge-ui/adapters`.
   * Optional `setLocale` / `setTimeZone` are synced from Bridge `setLocale` /
   * `setTimeZone`. Per-component `timeZone` still overrides on adapter methods.
   *
   * @default undefined
   */
  dates?: DateAdapter;

  /**
   * Default `color` for every colorable component (Button, Badge, Tabs,
   * Checkbox, form fields, pickers, …), replacing the library default
   * (`primary`, `dark`, or `secondary`). Use `"black"` for a monochrome UI;
   * to rebrand `primary`, change the palette in CSS instead.
   * Divider, Tooltip, Text, and Heading keep their neutral defaults.
   * Merge order: instance props → component `defaultProps` → chrome
   * `defaultProps` → `formDefaults` → `defaultColor` → lib defaults.
   *
   * @default undefined
   */
  defaultColor?: BridgeUIDefaultColor;

  /**
   * Global text direction.
   *
   * @default "ltr"
   */
  direction: Direction;

  /**
   * Default `size` / `rounded` for form controls (TextField, Select, Checkbox, …).
   * Merge order: instance props → component `defaultProps` → `formDefaults` → lib defaults.
   * Does not apply to non-form components (Button, Progress, Modal, …).
   *
   * @default undefined
   */
  formDefaults?: BridgeUIFormDefaults;

  /**
   * i18n adapter used to translate Bridge chrome strings
   * (`"Close"`, `"Hide password"`, …). Source English text is the lookup key.
   * When omitted, `resolveMessage` returns the source string.
   * Optional `setLocale` is invoked by Bridge `setLocale`.
   * Ready adapters ship from `@bridge-ui/adapters/{react,vue}/*`
   * (`i18n-dictionary`, `i18n-i18next`, `i18n-vue-i18n`).
   *
   * @default undefined
   */
  i18n?: I18nAdapter;

  /**
   * Icon adapter used to resolve semantic icon names.
   * Required when components use semantic names (`"clear"`, `"check"`, …).
   * Ready adapters ship from `@bridge-ui/adapters/{react,vue}/*`
   * (`icon-lucide`, `icon-heroicons`, `icon-tabler`, `icon-phosphor`, `icon-fontawesome`).
   *
   * @default undefined
   */
  icons?: IconAdapter;

  /**
   * Global locale.
   *
   * @default "en-US"
   */
  locale: string;

  /**
   * Default mobile threshold for `useBreakpoint` (`mobile` flag).
   *
   * @default "sm"
   */
  mobileBreakpoint: string;

  /**
   * Global theme.
   *
   * @default "light"
   */
  theme: string;

  /**
   * Default IANA time zone for date adapters and pickers.
   * `setTimeZone` updates this value and calls optional `dates.setTimeZone`.
   * Override per component with the `timeZone` prop.
   * v-model `Date` stays a UTC instant; wrap the model to store wall-clock fields.
   *
   * @default Intl.DateTimeFormat().resolvedOptions().timeZone
   */
  timeZone: string;
}

export interface AccordionConfigOverrides {}
export interface AccordionItemConfigOverrides {}
export interface ActionFooterConfigOverrides {}
export interface AlertConfigOverrides {}
export interface AutocompleteConfigOverrides {}
export interface AvatarConfigOverrides {}
export interface BadgeConfigOverrides {}
export interface BaseFieldConfigOverrides {}
export interface BreadcrumbConfigOverrides {}
export interface BreadcrumbItemConfigOverrides {}
export interface ButtonConfigOverrides {}
export interface ButtonGroupConfigOverrides {}
export interface CalendarConfigOverrides {}
export interface CardConfigOverrides {}
export interface CarouselConfigOverrides {}
export interface CarouselSlideConfigOverrides {}
export interface ChartBarConfigOverrides {}
export interface ChartFunnelConfigOverrides {}
export interface ChartLegendConfigOverrides {}
export interface ChartLineConfigOverrides {}
export interface ChartPieConfigOverrides {}
export interface ChartScatterConfigOverrides {}
export interface ChartTooltipConfigOverrides {}
export interface CheckboxConfigOverrides {}
export interface ChipConfigOverrides {}
export interface ColorFieldConfigOverrides {}
export interface ColorPickerConfigOverrides {}
export interface DataTableConfigOverrides {}
export interface DateFieldConfigOverrides {}
export interface DatePickerConfigOverrides {}
export interface DateRangeFieldConfigOverrides {}
export interface DateRangePickerConfigOverrides {}
export interface DateTimeFieldConfigOverrides {}
export interface DateTimePickerConfigOverrides {}
export interface DateTimeRangeFieldConfigOverrides {}
export interface DateTimeRangePickerConfigOverrides {}
export interface DividerConfigOverrides {}
export interface DrawerConfigOverrides {}
export interface EmptyStateConfigOverrides {}
export interface FileUploadConfigOverrides {}
export interface FormControlConfigOverrides {}
export interface FormFieldConfigOverrides {}
export interface HeadingConfigOverrides {}
export interface IconConfigOverrides {}
export interface LabelConfigOverrides {}
export interface LinkConfigOverrides {}
export interface ListConfigOverrides {}
export interface ListboxConfigOverrides {}
export interface ListItemConfigOverrides {}
export interface ListSectionConfigOverrides {}
export interface MenuConfigOverrides {}
export interface ModalConfigOverrides {}
export interface NumberFieldConfigOverrides {}
export interface OtpFieldConfigOverrides {}
export interface PaginationConfigOverrides {}
export interface PasswordFieldConfigOverrides {}
export interface PopoverConfigOverrides {}
export interface ProgressConfigOverrides {}
export interface QrCodeConfigOverrides {}
export interface RadioConfigOverrides {}
export interface RatingConfigOverrides {}
export interface ResizableConfigOverrides {}
export interface ResizableHandleConfigOverrides {}
export interface ResizablePanelConfigOverrides {}
export interface RichTextEditorConfigOverrides {}
export interface SelectConfigOverrides {}
export interface SidebarConfigOverrides {}
export interface SkeletonConfigOverrides {}
export interface SliderConfigOverrides {}
export interface SnackbarConfigOverrides {}
export interface SpinnerConfigOverrides {}
export interface StepConfigOverrides {}
export interface StepperConfigOverrides {}
export interface StepperFieldConfigOverrides {}
export interface SwitchConfigOverrides {}
export interface TabConfigOverrides {}
export interface TabItemConfigOverrides {}
export interface TableConfigOverrides {}
export interface TabListConfigOverrides {}
export interface TabPanelConfigOverrides {}
export interface TabsConfigOverrides {}
export interface TextConfigOverrides {}
export interface TextareaConfigOverrides {}
export interface TextFieldConfigOverrides {}
export interface TimeFieldConfigOverrides {}
export interface TimePanelConfigOverrides {}
export interface TimePickerConfigOverrides {}
export interface TimeRangeFieldConfigOverrides {}
export interface TimeRangePickerConfigOverrides {}
export interface ToggleGroupConfigOverrides {}
export interface ToggleItemConfigOverrides {}
export interface TooltipConfigOverrides {}

export interface AccordionConfigBase {
  classes: object;
  defaultProps: Partial<{
    color: keyof AccordionColor;
    disabled: boolean;
    multiple: boolean;
    size: keyof AccordionSize;
    variant: keyof AccordionVariant;
  }>;
  tokens: Partial<{
    color: Record<string, AccordionColorItem>;
    size: Record<string, AccordionSizeItem>;
    variant: Record<string, AccordionVariantItem>;
  }>;
}

export interface AccordionItemConfigBase {
  classes: object;
  defaultProps: Partial<{
    disabled: boolean;
  }>;
}

export interface ActionFooterConfigBase {
  classes: object;
  defaultProps: Partial<{
    applyVariant: keyof ButtonVariant;
    cancelVariant: keyof ButtonVariant;
    color: keyof ButtonColor;
  }>;
}

export interface AlertConfigBase {
  classes: object;
  defaultProps: Partial<{
    color: keyof AlertColor;
    padding: keyof AlertPadding;
    rounded: keyof AlertRounded;
    shadow: keyof AlertShadow;
    variant: keyof AlertVariant;
  }>;
  tokens: Partial<{
    padding: Record<string, AlertPaddingItem>;
    rounded: Record<string, string>;
    shadow: Record<string, string>;
    variant: Record<string, Record<string, AlertColorItem>>;
  }>;
}

export interface AutocompleteConfigBase {
  classes: object;
  defaultProps: Partial<{
    color: keyof FormFieldColor;
    hideErrorMessage: boolean;
    rounded: keyof FormFieldRounded;
    showDescriptionOnError: boolean;
    showErrorIcon: boolean;
    showFooter: boolean;
    size: keyof FormFieldSize;
    variant: keyof FormFieldVariant;
  }>;
}

export interface AvatarConfigBase {
  classes: object;
  defaultProps: Partial<{
    color: keyof AvatarColor;
    rounded: keyof AvatarRounded;
    size: keyof AvatarSize;
  }>;
  tokens: Partial<{
    color: Record<string, AvatarColorItem>;
    iconSize: Record<string, AvatarIconSizeItem>;
    rounded: Record<string, string>;
    size: Record<string, string>;
  }>;
}

export interface BadgeConfigBase {
  classes: object;
  defaultProps: Partial<{
    color: keyof BadgeColor;
    density: keyof BadgeDensity;
    rounded: keyof BadgeRounded;
    size: keyof BadgeSize;
    variant: keyof BadgeVariant;
  }>;
  tokens: Partial<{
    density: Record<string, Record<string, string>>;
    rounded: Record<string, string>;
    variant: Record<string, Record<string, BadgeColorItem>>;
  }>;
}

export interface BaseFieldConfigBase {
  classes: object;
  defaultProps: Partial<{
    hideErrorMessage: boolean;
    showDescriptionOnError: boolean;
    size: keyof BaseFieldSize;
  }>;
  tokens: Partial<{
    size: Record<string, BaseFieldSizeItem>;
  }>;
}

export interface BreadcrumbConfigBase {
  classes: object;
  defaultProps: Partial<{
    size: keyof BreadcrumbSize;
  }>;
  tokens: Partial<{
    size: Record<string, BreadcrumbSizeItem>;
  }>;
}

export interface BreadcrumbItemConfigBase {
  classes: object;
  defaultProps: Partial<{
    current: boolean;
    disabled: boolean;
  }>;
}

export interface ButtonConfigBase {
  classes: object;
  defaultProps: Partial<{
    color: keyof ButtonColor;
    density: keyof ButtonDensity;
    rounded: keyof ButtonRounded;
    size: keyof ButtonSize;
    variant: keyof ButtonVariant;
  }>;
  tokens: Partial<{
    density: Record<string, Record<string, string>>;
    rounded: Record<string, string>;
    variant: Record<string, Record<string, ButtonColorItem>>;
  }>;
}

export interface ButtonGroupConfigBase {
  classes: object;
  defaultProps: Partial<{
    color: keyof ButtonColor;
    density: keyof ButtonDensity;
    full: boolean;
    orientation: keyof ButtonGroupOrientation;
    rounded: keyof ButtonRounded;
    separator: boolean;
    size: keyof ButtonSize;
    variant: keyof ButtonVariant;
  }>;
  tokens: Partial<{
    orientation: Record<string, ButtonGroupOrientationItem>;
  }>;
}

export interface CalendarConfigBase {
  classes: object;
  defaultProps: Partial<{
    color: keyof CalendarColor;
    fill: boolean;
    granularity: "day" | "year" | "month";
    hideMonths: boolean;
    hideOutsideDays: boolean;
    hideWeekdays: boolean;
    hideYears: boolean;
    rounded: keyof CalendarRounded;
    startOfWeek: number;
  }>;
  tokens: Partial<{
    color: Record<string, CalendarColorItem>;
    day: Partial<CalendarDay>;
    rounded: Record<string, string>;
  }>;
}

export interface CardConfigBase {
  classes: object;
  defaultProps: Partial<{
    padding: keyof CardPadding;
    rounded: keyof CardRounded;
    shadow: keyof CardShadow;
    variant: keyof CardVariant;
  }>;
  tokens: Partial<{
    padding: Record<string, CardPaddingItem>;
    rounded: Record<string, CardRoundedItem>;
    shadow: Record<string, string>;
    variant: Record<string, CardVariantItem>;
  }>;
}

export interface CarouselConfigBase {
  classes: object;
  defaultProps: Partial<{
    autoPlay: number | boolean;
    defaultIndex: number;
    gap: number;
    indicators: boolean;
    loop: boolean;
    orientation: "vertical" | "horizontal";
    size: keyof CarouselSize;
    slidesPerView: number;
  }>;
  tokens: Partial<{
    size: Record<string, CarouselSizeItem>;
  }>;
}

export interface CarouselSlideConfigBase {
  classes: object;
  defaultProps: Partial<object>;
}

/**
 * Registry defaults shared by every chart root.
 */
type ChartRootDefaultProps = {
  animation: boolean;
  height: number | string;
  palette: string[];
  size: keyof ChartSize;
};

/**
 * Token overrides shared by every chart root.
 */
type ChartRootTokens = Partial<{
  color: Record<string, ChartColorItem>;
  size: Record<string, ChartSizeItem>;
  theme: Partial<ChartTheme>;
}>;

export interface ChartBarConfigBase {
  classes: object;
  defaultProps: Partial<
    ChartRootDefaultProps & {
      labels: boolean;
      orientation: ChartOrientation;
      radius: number;
    }
  >;
  tokens: ChartRootTokens;
}

export interface ChartFunnelConfigBase {
  classes: object;
  defaultProps: Partial<
    ChartRootDefaultProps & {
      align: ChartFunnelAlign;
      labelPosition: ChartLabelPosition;
      labels: boolean;
      sort: ChartFunnelSort;
    }
  >;
  tokens: ChartRootTokens;
}

export interface ChartLegendConfigBase {
  classes: object;
  defaultProps: Partial<{
    align: "end" | "start" | "center";
    interactive: boolean;
    position: "top" | "left" | "right" | "bottom";
    showPercent: boolean;
    showValue: boolean;
  }>;
}

export interface ChartLineConfigBase {
  classes: object;
  defaultProps: Partial<
    ChartRootDefaultProps & {
      area: boolean;
      areaOpacity: number;
      curve: ChartCurve;
      labels: boolean;
      showPoints: boolean;
      step: ChartStep;
    }
  >;
  tokens: ChartRootTokens;
}

export interface ChartPieConfigBase {
  classes: object;
  defaultProps: Partial<
    ChartRootDefaultProps & {
      cornerRadius: number;
      labelPosition: ChartLabelPosition;
      labels: boolean;
      minAngle: number;
      padAngle: number;
      rose: ChartPieRose;
      thickness: number;
      variant: ChartPieVariant;
    }
  >;
  tokens: ChartRootTokens;
}

export interface ChartScatterConfigBase {
  classes: object;
  defaultProps: Partial<
    ChartRootDefaultProps & {
      bubbleSize: [number, number];
      symbolSize: number;
    }
  >;
  tokens: ChartRootTokens;
}

export interface ChartTooltipConfigBase {
  classes: object;
}

export interface CheckboxConfigBase {
  classes: object;
  defaultProps: Partial<{
    color: keyof CheckboxColor;
    hideErrorMessage: boolean;
    rounded: keyof CheckboxRounded;
    size: keyof CheckboxSize;
    variant: ControlGroupVariant;
  }>;
  tokens: Partial<{
    color: Record<string, CheckboxColorItem>;
    rounded: Record<string, string>;
    size: Record<string, string>;
  }>;
}

export interface ChipConfigBase {
  classes: object;
  defaultProps: Partial<{
    size: keyof ChipSize;
  }>;
  tokens: Partial<{
    size: Record<string, ChipSizeItem>;
  }>;
}

export interface ColorFieldConfigBase {
  classes: object;
  defaultProps: Partial<{
    alpha: boolean;
    color: keyof FormFieldColor;
    editable: boolean;
    fill: boolean;
    format: "hex" | "hsl" | "rgb" | "hexa" | "hsla" | "rgba";
    hideErrorMessage: boolean;
    rounded: keyof FormFieldRounded;
    showDescriptionOnError: boolean;
    showErrorIcon: boolean;
    showFooter: boolean;
    showSwatch: boolean;
    size: keyof FormFieldSize;
    variant: keyof FormFieldVariant;
  }>;
}

export interface ColorPickerConfigBase {
  classes: object;
  defaultProps: Partial<{
    alpha: boolean;
    color: keyof ButtonColor;
    fill: boolean;
    format: "hex" | "hsl" | "rgb" | "hexa" | "hsla" | "rgba";
    rounded: keyof ColorPickerRounded;
    showFooter: boolean;
  }>;
  tokens: Partial<{
    rounded: Record<string, string>;
    size: Record<string, ColorPickerSizeItem>;
  }>;
}

export interface DataTableConfigBase {
  classes: object;
  defaultProps: Partial<{
    full: boolean;
    hoverable: boolean;
    loadingVariant: "bar" | "overlay";
    rounded: keyof TableRounded;
    selectionMode: "single" | "multiple";
    size: keyof TableSize;
    stickyHeader: "boxed" | boolean;
    striped: boolean;
    variant: keyof TableVariant;
  }>;
}

export interface DateFieldConfigBase {
  classes: object;
  defaultProps: Partial<{
    color: keyof FormFieldColor;
    editable: boolean;
    fill: boolean;
    granularity: "day" | "year" | "month";
    hideErrorMessage: boolean;
    hideMonths: boolean;
    hideOutsideDays: boolean;
    hideWeekdays: boolean;
    hideYears: boolean;
    multiple: boolean;
    range: boolean;
    rounded: keyof FormFieldRounded;
    showDescriptionOnError: boolean;
    showErrorIcon: boolean;
    showFooter: boolean;
    size: keyof FormFieldSize;
    startOfWeek: number;
    timeZone: string;
    variant: keyof FormFieldVariant;
  }>;
}

export interface DatePickerConfigBase {
  classes: object;
  defaultProps: Partial<{
    color: keyof CalendarColor;
    error: boolean;
    fill: boolean;
    granularity: "day" | "year" | "month";
    hideMonths: boolean;
    hideOutsideDays: boolean;
    hideWeekdays: boolean;
    hideYears: boolean;
    multiple: boolean;
    range: boolean;
    rounded: keyof CalendarRounded;
    showFooter: boolean;
    startOfWeek: number;
    timeZone: string;
  }>;
}

export interface DateRangeFieldConfigBase {
  classes: object;
  defaultProps: Partial<{
    color: keyof FormFieldColor;
    editable: boolean;
    fill: boolean;
    granularity: "day" | "year" | "month";
    hideErrorMessage: boolean;
    hideMonths: boolean;
    hideOutsideDays: boolean;
    hideWeekdays: boolean;
    hideYears: boolean;
    orientation: "vertical" | "horizontal";
    rounded: keyof FormFieldRounded;
    showDescriptionOnError: boolean;
    showErrorIcon: boolean;
    showFooter: boolean;
    size: keyof FormFieldSize;
    startOfWeek: number;
    timeZone: string;
    variant: keyof FormFieldVariant;
  }>;
}

export interface DateRangePickerConfigBase {
  classes: object;
  defaultProps: Partial<{
    color: keyof CalendarColor;
    error: boolean;
    fill: boolean;
    granularity: "day" | "year" | "month";
    hideMonths: boolean;
    hideOutsideDays: boolean;
    hideWeekdays: boolean;
    hideYears: boolean;
    orientation: "vertical" | "horizontal";
    rounded: keyof CalendarRounded;
    showFooter: boolean;
    startOfWeek: number;
    timeZone: string;
  }>;
}

export interface DateTimeFieldConfigBase {
  classes: object;
  defaultProps: Partial<{
    ampm: boolean;
    color: keyof FormFieldColor;
    editable: boolean;
    fill: boolean;
    hideErrorMessage: boolean;
    hideMonths: boolean;
    hideOutsideDays: boolean;
    hideWeekdays: boolean;
    hideYears: boolean;
    interval: number;
    rounded: keyof FormFieldRounded;
    showDescriptionOnError: boolean;
    showErrorIcon: boolean;
    showFooter: boolean;
    showSeconds: boolean;
    size: keyof FormFieldSize;
    startOfWeek: number;
    timeZone: string;
    variant: keyof FormFieldVariant;
  }>;
}

export interface DateTimePickerConfigBase {
  classes: object;
  defaultProps: Partial<{
    ampm: boolean;
    color: keyof CalendarColor;
    error: boolean;
    fill: boolean;
    hideMonths: boolean;
    hideOutsideDays: boolean;
    hideWeekdays: boolean;
    hideYears: boolean;
    interval: number;
    rounded: keyof CalendarRounded;
    showFooter: boolean;
    showSeconds: boolean;
    startOfWeek: number;
    timeZone: string;
  }>;
}

export interface DateTimeRangeFieldConfigBase {
  classes: object;
  defaultProps: Partial<{
    ampm: boolean;
    color: keyof FormFieldColor;
    editable: boolean;
    fill: boolean;
    hideErrorMessage: boolean;
    hideMonths: boolean;
    hideOutsideDays: boolean;
    hideWeekdays: boolean;
    hideYears: boolean;
    interval: number;
    orientation: "vertical" | "horizontal";
    rounded: keyof FormFieldRounded;
    showDescriptionOnError: boolean;
    showErrorIcon: boolean;
    showFooter: boolean;
    showSeconds: boolean;
    size: keyof FormFieldSize;
    startOfWeek: number;
    timeZone: string;
    variant: keyof FormFieldVariant;
  }>;
}

export interface DateTimeRangePickerConfigBase {
  classes: object;
  defaultProps: Partial<{
    ampm: boolean;
    color: keyof CalendarColor;
    error: boolean;
    fill: boolean;
    hideMonths: boolean;
    hideOutsideDays: boolean;
    hideWeekdays: boolean;
    hideYears: boolean;
    interval: number;
    orientation: "vertical" | "horizontal";
    rounded: keyof CalendarRounded;
    showFooter: boolean;
    showSeconds: boolean;
    startOfWeek: number;
    timeZone: string;
  }>;
}

export interface DividerConfigBase {
  classes: object;
  defaultProps: Partial<{
    color: keyof DividerColor;
    orientation: keyof DividerOrientation;
  }>;
  tokens: Partial<{
    color: Record<string, string>;
    orientation: Record<string, string>;
  }>;
}

export interface DrawerConfigBase {
  classes: object;
  defaultProps: Partial<{
    blur: keyof DrawerBlur;
    placement: keyof DrawerPlacement;
    size: keyof DrawerSize;
    stackEffect: keyof ModalStackEffect;
    teleportTo: false | string;
    transition: keyof DrawerTransition;
  }>;
  tokens: Partial<{
    blur: Record<string, string>;
    placement: Record<string, string>;
    size: Record<string, DrawerSizeItem>;
    stackEffect: Record<string, string>;
    transition: Partial<Record<string, Partial<DrawerTransitionLayer>>>;
  }>;
}

export interface EmptyStateConfigBase {
  classes: object;
  defaultProps: Partial<{
    align: keyof EmptyStateAlign;
    mediaDecorative: boolean;
    size: keyof EmptyStateSize;
    titleAs: "p" | "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "div";
  }>;
  tokens: Partial<{
    align: Record<string, string>;
    size: Record<string, EmptyStateSizeItem>;
  }>;
}

export interface FileUploadConfigBase {
  classes: object;
  defaultProps: Partial<{
    color: keyof FileUploadColor;
    multiple: boolean;
    orientation: keyof FileUploadOrientation;
    rounded: keyof FileUploadRounded;
    size: keyof FileUploadSize;
    variant: keyof FileUploadVariant;
  }>;
  tokens: Partial<{
    color: Record<string, FileUploadColorItem>;
    orientation: Record<string, FileUploadOrientationItem>;
    rounded: Record<string, string>;
    size: Record<string, FileUploadSizeItem>;
    state: Record<string, FileUploadStateItem>;
    variant: Record<string, FileUploadVariantItem>;
  }>;
}

export interface FormControlConfigBase {
  classes: object;
  defaultProps: Partial<{
    hideErrorMessage: boolean;
    size: keyof LabelSize;
  }>;
}

export interface FormFieldConfigBase {
  classes: object;
  defaultProps: Partial<{
    color: keyof FormFieldColor;
    hideErrorMessage: boolean;
    rounded: keyof FormFieldRounded;
    showDescriptionOnError: boolean;
    showErrorIcon: boolean;
    size: keyof FormFieldSize;
    variant: keyof FormFieldVariant;
  }>;
  tokens: Partial<{
    color: Record<string, FormFieldColorItem>;
    rounded: Record<string, string>;
    size: Record<string, FormFieldSizeItem>;
    variant: Record<string, FormFieldVariantItem>;
  }>;
}

export interface HeadingConfigBase {
  classes: object;
  defaultProps: Partial<{
    color: keyof TextColor;
    size: keyof TextSize;
    variant: keyof TextVariant;
    weight: keyof TextWeight;
  }>;
  tokens: Partial<{
    level: Partial<Record<keyof HeadingLevel, string>>;
    size: Record<string, string>;
    variant: Record<string, Record<string, string>>;
    weight: Record<string, string>;
  }>;
}

export interface IconConfigBase {
  defaultProps: Partial<{
    size: keyof IconSize;
  }>;
  tokens: Partial<{
    size: Record<string, string>;
  }>;
}

export interface LabelConfigBase {
  classes: object;
  defaultProps: Partial<{
    size: keyof LabelSize;
  }>;
  tokens: Partial<{
    size: Record<string, string>;
  }>;
}

export interface LinkConfigBase {
  classes: object;
  defaultProps: Partial<{
    color: keyof LinkColor;
    size: keyof LinkSize;
    underline: keyof LinkUnderline;
  }>;
  tokens: Partial<{
    color: Record<string, LinkColorItem>;
    size: Record<string, string>;
    underline: Record<string, string>;
  }>;
}

export interface ListConfigBase {
  classes: object;
  defaultProps: Partial<{
    size: keyof ListSize;
  }>;
  tokens: Partial<{
    size: Record<string, ListSizeItem>;
  }>;
}

export interface ListboxConfigBase {
  classes: object;
  defaultProps: Partial<{
    color: keyof ListboxColor;
    matchWidth: boolean;
    rounded: keyof ListboxRounded;
    showFooter: boolean;
    size: keyof ListboxSize;
  }>;
  tokens: Partial<{
    color: Record<string, ListboxColorItem>;
    rounded: Record<string, string>;
    size: Record<string, ListboxSizeItem>;
  }>;
}

export interface ListItemConfigBase {
  classes: object;
  defaultProps: Partial<{
    role: "button" | "option" | "menuitem";
    selectedIcon: unknown;
  }>;
}

export interface ListSectionConfigBase {
  classes: object;
}

export interface MenuConfigBase {
  classes: object;
  defaultProps: Partial<{
    rounded: keyof MenuRounded;
    shadow: keyof MenuShadow;
  }>;
  tokens: Partial<{
    rounded: Record<string, string>;
    shadow: Record<string, string>;
  }>;
}

export interface ModalConfigBase {
  classes: object;
  defaultProps: Partial<{
    align: keyof ModalAlign;
    blur: keyof ModalBlur;
    size: keyof ModalSize;
    stackEffect: keyof ModalStackEffect;
    teleportTo: false | string;
    transition: keyof ModalTransition;
  }>;
  tokens: Partial<{
    align: Record<string, string>;
    blur: Record<string, string>;
    size: Record<string, string>;
    stackEffect: Record<string, string>;
    transition: Partial<Record<string, Partial<ModalTransitionLayer>>>;
  }>;
}

export interface NumberFieldConfigBase {
  classes: object;
  defaultProps: Partial<{
    color: keyof FormFieldColor;
    controlVariant: keyof StepperFieldControlVariant;
    hideErrorMessage: boolean;
    rounded: keyof FormFieldRounded;
    showDescriptionOnError: boolean;
    showErrorIcon: boolean;
    size: keyof FormFieldSize;
    variant: keyof FormFieldVariant;
  }>;
  tokens: Partial<{
    controlVariant: Record<string, StepperFieldControlVariantItem>;
  }>;
}

export interface OtpFieldConfigBase {
  classes: object;
  defaultProps: Partial<{
    color: keyof OtpFieldColor;
    hideErrorMessage: boolean;
    length: number;
    rounded: keyof OtpFieldRounded;
    showDescriptionOnError: boolean;
    size: keyof OtpFieldSize;
    type: "numeric" | "alphanumeric";
    variant: keyof OtpFieldVariant;
  }>;
  tokens: Partial<{
    color: Record<string, OtpFieldColorItem>;
    rounded: Record<string, OtpFieldRoundedItem>;
    size: Record<string, OtpFieldSizeItem>;
    variant: Record<string, OtpFieldVariantItem>;
  }>;
}

export interface PaginationConfigBase {
  classes: object;
  defaultProps: Partial<{
    boundaryCount: number;
    color: keyof PaginationColor;
    disabled: boolean;
    hideNextButton: boolean;
    hidePrevButton: boolean;
    mode: "simple" | "numbered";
    rounded: keyof PaginationRounded;
    siblingCount: number;
    size: keyof PaginationSize;
    variant: keyof PaginationVariant;
  }>;
  tokens: Partial<{
    color: Record<string, PaginationColorItem>;
    rounded: Record<string, PaginationRoundedItem>;
    size: Record<string, PaginationSizeItem>;
    variant: Record<string, PaginationVariantItem>;
  }>;
}

export interface PasswordFieldConfigBase {
  classes: object;
  defaultProps: Partial<{
    color: keyof FormFieldColor;
    hideErrorMessage: boolean;
    rounded: keyof FormFieldRounded;
    showDescriptionOnError: boolean;
    showErrorIcon: boolean;
    size: keyof FormFieldSize;
    variant: keyof FormFieldVariant;
  }>;
}

export interface PopoverConfigBase {
  classes: object;
  defaultProps: Partial<{
    rounded: keyof PopoverRounded;
    shadow: keyof PopoverShadow;
  }>;
  tokens: Partial<{
    rounded: Record<string, string>;
    shadow: Record<string, string>;
  }>;
}

export interface ProgressConfigBase {
  classes: object;
  defaultProps: Partial<{
    color: keyof ProgressColor;
    rounded: keyof ProgressRounded;
    size: keyof ProgressSize;
    variant: keyof ProgressVariant;
  }>;
  tokens: Partial<{
    color: Record<string, ProgressColorItem>;
    rounded: Record<string, string>;
    size: Record<string, string>;
    variant: Record<string, string>;
  }>;
}

export interface QrCodeConfigBase {
  classes: object;
  defaultProps: Partial<{
    background: string;
    bordered: boolean;
    color: string;
    errorLevel: QrCodeErrorLevel;
    iconSize: number;
    rounded: keyof QrCodeRounded;
    size: number;
  }>;
  tokens: Partial<{
    rounded: Record<string, string>;
  }>;
}

export interface RadioConfigBase {
  classes: object;
  defaultProps: Partial<{
    color: keyof RadioColor;
    hideErrorMessage: boolean;
    rounded: keyof RadioRounded;
    size: keyof RadioSize;
    variant: ControlGroupVariant;
  }>;
  tokens: Partial<{
    color: Record<string, RadioColorItem>;
    rounded: Record<string, string>;
    size: Record<string, string>;
  }>;
}

export interface RatingConfigBase {
  classes: object;
  defaultProps: Partial<{
    color: keyof RatingColor;
    hideErrorMessage: boolean;
    icon: SemanticIconName;
    max: number;
    size: keyof RatingSize;
    step: number;
  }>;
  tokens: Partial<{
    color: Record<string, RatingColorItem>;
    size: Record<string, string>;
  }>;
}

export interface ResizableConfigBase {
  classes: object;
  defaultProps: Partial<{
    disabled: boolean;
    keyboardStep: number;
    orientation: keyof ResizableOrientation;
  }>;
  tokens: Partial<{
    orientation: Record<string, ResizableOrientationItem>;
  }>;
}

export interface ResizableHandleConfigBase {
  classes: object;
  defaultProps: Partial<{
    disabled: boolean;
    hideGrip: boolean;
  }>;
}

export interface ResizablePanelConfigBase {
  classes: object;
  defaultProps: Partial<{
    collapsedSize: number;
    collapsible: boolean;
    maxSize: number;
    minSize: number;
  }>;
}

export interface RichTextEditorConfigBase {
  classes: object;
  defaultProps: Partial<{
    color: keyof FormFieldColor;
    format: "html" | "json";
    hideErrorMessage: boolean;
    rounded: keyof FormFieldRounded;
    showDescriptionOnError: boolean;
    showErrorIcon: boolean;
    size: keyof FormFieldSize;
    tools: RichTextTool[];
    variant: keyof FormFieldVariant;
  }>;
  tokens: Partial<{
    rounded: Record<string, string>;
    size: Record<string, RichTextEditorSizeItem>;
  }>;
}

export interface SelectConfigBase {
  classes: object;
  defaultProps: Partial<{
    color: keyof FormFieldColor;
    hideErrorMessage: boolean;
    rounded: keyof FormFieldRounded;
    showDescriptionOnError: boolean;
    showErrorIcon: boolean;
    showFooter: boolean;
    size: keyof FormFieldSize;
    variant: keyof FormFieldVariant;
  }>;
}

export interface SidebarConfigBase {
  classes: object;
  defaultProps: Partial<{
    collapsible: keyof SidebarCollapsible;
    defaultOpen: boolean;
    side: keyof SidebarSide;
    variant: keyof SidebarVariant;
  }>;
  tokens: Partial<{
    collapsible: Record<string, SidebarCollapsibleItem>;
    side: Record<string, string>;
    variant: Record<string, SidebarVariantItem>;
    width: Partial<SidebarWidth>;
  }>;
}

export interface SkeletonConfigBase {
  classes: object;
  defaultProps: Partial<{
    rounded: keyof SkeletonRounded;
  }>;
  tokens: Partial<{
    rounded: Record<string, string>;
  }>;
}

export interface SliderConfigBase {
  classes: object;
  defaultProps: Partial<{
    color: keyof SliderColor;
    hideErrorMessage: boolean;
    max: number;
    min: number;
    rounded: keyof SliderRounded;
    showDescriptionOnError: boolean;
    showStops: boolean;
    showTooltip: boolean;
    size: keyof SliderSize;
    step: number;
  }>;
  tokens: Partial<{
    color: Record<string, SliderColorItem>;
    rounded: Record<string, string>;
    size: Record<string, SliderSizeItem>;
  }>;
}

export interface SnackbarConfigBase {
  classes: object;
  defaultProps: Partial<{
    closeButton: boolean;
    color: keyof SnackbarColor;
    duration: false | number;
    padding: keyof SnackbarPadding;
    position: keyof SnackbarPosition;
    progressbar: boolean;
    rounded: keyof SnackbarRounded;
    teleportTo: false | string;
    transition: keyof SnackbarTransition;
  }>;
  tokens: Partial<{
    color: Record<string, SnackbarColorItem>;
    padding: Record<string, SnackbarPaddingItem>;
    position: Record<string, string>;
    rounded: Record<string, SnackbarRoundedItem>;
    transition: Record<string, string>;
  }>;
}

export interface SpinnerConfigBase {
  classes: object;
  defaultProps: Partial<{
    color: keyof SpinnerColor;
    disableShrink: boolean;
    enableTrack: boolean;
    size: keyof SpinnerSize;
    thickness: number;
    variant: keyof SpinnerVariant;
  }>;
  tokens: Partial<{
    color: Record<string, SpinnerColorItem>;
    size: Record<string, string>;
    variant: Record<string, string>;
  }>;
}

export interface StepConfigBase {
  classes: object;
  defaultProps: Partial<{
    disabled: boolean;
    error: boolean;
  }>;
}

export interface StepperConfigBase {
  classes: object;
  defaultProps: Partial<{
    color: keyof StepperColor;
    linear: boolean;
    orientation: keyof StepperOrientation;
    size: keyof StepperSize;
  }>;
  tokens: Partial<{
    color: Record<string, StepperColorItem>;
    orientation: Record<string, StepperOrientationItem>;
    size: Record<string, StepperSizeItem>;
  }>;
}

export interface StepperFieldConfigBase {
  classes: object;
  defaultProps: Partial<{
    color: keyof FormFieldColor;
    controlVariant: keyof StepperFieldControlVariant;
    hideErrorMessage: boolean;
    rounded: keyof FormFieldRounded;
    showDescriptionOnError: boolean;
    showErrorIcon: boolean;
    size: keyof FormFieldSize;
    variant: keyof FormFieldVariant;
  }>;
  tokens: Partial<{
    controlVariant: Record<string, StepperFieldControlVariantItem>;
  }>;
}

export interface SwitchConfigBase {
  classes: object;
  defaultProps: Partial<{
    color: keyof SwitchColor;
    hideErrorMessage: boolean;
    rounded: keyof SwitchRounded;
    size: keyof SwitchSize;
    variant: ControlGroupVariant;
  }>;
  tokens: Partial<{
    color: Record<string, SwitchColorItem>;
    rounded: Record<string, string>;
    size: Record<string, string>;
  }>;
}

export interface TabConfigBase {
  classes: object;
}

export interface TabItemConfigBase {
  classes: object;
  defaultProps: Partial<{
    keepMounted: boolean;
  }>;
}

export interface TableConfigBase {
  classes: object;
  defaultProps: Partial<{
    full: boolean;
    hoverable: boolean;
    rounded: keyof TableRounded;
    size: keyof TableSize;
    stickyHeader: boolean;
    striped: boolean;
    variant: keyof TableVariant;
  }>;
  tokens: Partial<{
    align: Record<string, TableAlignItem>;
    rounded: Record<string, TableRoundedItem>;
    size: Record<string, TableSizeItem>;
    variant: Record<string, TableVariantItem>;
  }>;
}

export interface TabListConfigBase {
  classes: object;
}

export interface TabPanelConfigBase {
  classes: object;
  defaultProps: Partial<{
    keepMounted: boolean;
  }>;
}

export interface TabsConfigBase {
  classes: object;
  defaultProps: Partial<{
    activation: "manual" | "automatic";
    color: keyof TabsColor;
    keepMounted: boolean;
    orientation: keyof TabsOrientation;
    size: keyof TabsSize;
    variant: keyof TabsVariant;
  }>;
  tokens: Partial<{
    color: Record<string, TabsColorItem>;
    orientation: Record<string, TabsOrientationItem>;
    size: Record<string, TabsSizeItem>;
    variant: Record<string, TabsVariantItem>;
  }>;
}

export interface TextConfigBase {
  classes: object;
  defaultProps: Partial<{
    color: keyof TextColor;
    size: keyof TextSize;
    variant: keyof TextVariant;
    weight: keyof TextWeight;
  }>;
  tokens: Partial<{
    size: Record<string, string>;
    variant: Record<string, Record<string, string>>;
    weight: Record<string, string>;
  }>;
}

export interface TextareaConfigBase {
  classes: object;
  defaultProps: Partial<{
    autosize: boolean;
    color: keyof FormFieldColor;
    hideErrorMessage: boolean;
    resize: keyof TextareaResize;
    rounded: keyof FormFieldRounded;
    showDescriptionOnError: boolean;
    showErrorIcon: boolean;
    size: keyof FormFieldSize;
    variant: keyof FormFieldVariant;
  }>;
  tokens: Partial<{
    resize: Record<string, string>;
  }>;
}

export interface TextFieldConfigBase {
  classes: object;
  defaultProps: Partial<{
    color: keyof FormFieldColor;
    hideErrorMessage: boolean;
    rounded: keyof FormFieldRounded;
    showDescriptionOnError: boolean;
    showErrorIcon: boolean;
    size: keyof FormFieldSize;
    variant: keyof FormFieldVariant;
  }>;
}

export interface TimeFieldConfigBase {
  classes: object;
  defaultProps: Partial<{
    ampm: boolean;
    color: keyof FormFieldColor;
    editable: boolean;
    fill: boolean;
    hideErrorMessage: boolean;
    interval: number;
    rounded: keyof FormFieldRounded;
    showDescriptionOnError: boolean;
    showErrorIcon: boolean;
    showFooter: boolean;
    showSeconds: boolean;
    size: keyof FormFieldSize;
    timeZone: string;
    variant: keyof FormFieldVariant;
  }>;
}

export interface TimePanelConfigBase {
  classes: object;
  defaultProps: Partial<{
    ampm: boolean;
    color: keyof TimeColor;
    fill: boolean;
    interval: number;
    rounded: keyof TimeRounded;
    showSeconds: boolean;
  }>;
  tokens: Partial<{
    color: Record<string, TimeColorItem>;
    rounded: Record<string, string>;
  }>;
}

export interface TimePickerConfigBase {
  classes: object;
  defaultProps: Partial<{
    ampm: boolean;
    color: keyof TimeColor;
    error: boolean;
    fill: boolean;
    interval: number;
    rounded: keyof TimeRounded;
    showFooter: boolean;
    showSeconds: boolean;
    timeZone: string;
  }>;
}

export interface TimeRangeFieldConfigBase {
  classes: object;
  defaultProps: Partial<{
    ampm: boolean;
    color: keyof FormFieldColor;
    editable: boolean;
    fill: boolean;
    hideErrorMessage: boolean;
    interval: number;
    rounded: keyof FormFieldRounded;
    showDescriptionOnError: boolean;
    showErrorIcon: boolean;
    showFooter: boolean;
    showSeconds: boolean;
    size: keyof FormFieldSize;
    timeZone: string;
    variant: keyof FormFieldVariant;
  }>;
}

export interface TimeRangePickerConfigBase {
  classes: object;
  defaultProps: Partial<{
    ampm: boolean;
    color: keyof TimeColor;
    error: boolean;
    fill: boolean;
    interval: number;
    rounded: keyof TimeRounded;
    showFooter: boolean;
    showSeconds: boolean;
    timeZone: string;
  }>;
}

export interface ToggleGroupConfigBase {
  classes: object;
  defaultProps: Partial<{
    color: keyof ToggleGroupColor;
    disabled: boolean;
    full: boolean;
    multiple: boolean;
    orientation: keyof ToggleGroupOrientation;
    rounded: keyof ToggleGroupRounded;
    size: keyof ToggleGroupSize;
    variant: keyof ToggleGroupVariant;
  }>;
  tokens: Partial<{
    color: Record<string, ToggleGroupColorItem>;
    orientation: Record<string, ToggleGroupOrientationItem>;
    rounded: Record<string, ToggleGroupRoundedItem>;
    size: Record<string, ToggleGroupSizeItem>;
    variant: Record<string, ToggleGroupVariantItem>;
  }>;
}

export interface ToggleItemConfigBase {
  classes: object;
  defaultProps: Partial<{
    disabled: boolean;
  }>;
}

export interface TooltipConfigBase {
  classes: object;
  defaultProps: Partial<{
    arrow: boolean;
    closeDelay: number;
    color: keyof TooltipColor;
    offset: number;
    openDelay: number;
    placement: string;
    rounded: keyof TooltipRounded;
    size: keyof TooltipSize;
    strategy: "fixed" | "absolute";
    teleportTo: false | string;
  }>;
  tokens: Partial<{
    color: Record<string, TooltipColorItem>;
    rounded: Record<string, string>;
    size: Record<string, TooltipSizeItem>;
  }>;
}

/**
 * Registry entries keyed by component name. Augment via
 * `declare module "@bridge-ui/core/Config"` to register components shipped
 * outside Bridge (typed `components.X` and `useBridgeUIComponent` names).
 */
export interface BridgeUIComponentsRegistry {
  Accordion: Partial<Overwrite<AccordionConfigBase, AccordionConfigOverrides>>;
  AccordionItem: Partial<
    Overwrite<AccordionItemConfigBase, AccordionItemConfigOverrides>
  >;
  ActionFooter: Partial<
    Overwrite<ActionFooterConfigBase, ActionFooterConfigOverrides>
  >;
  Alert: Partial<Overwrite<AlertConfigBase, AlertConfigOverrides>>;
  Autocomplete: Partial<
    Overwrite<AutocompleteConfigBase, AutocompleteConfigOverrides>
  >;
  Avatar: Partial<Overwrite<AvatarConfigBase, AvatarConfigOverrides>>;
  Badge: Partial<Overwrite<BadgeConfigBase, BadgeConfigOverrides>>;
  BaseField: Partial<Overwrite<BaseFieldConfigBase, BaseFieldConfigOverrides>>;
  Breadcrumb: Partial<
    Overwrite<BreadcrumbConfigBase, BreadcrumbConfigOverrides>
  >;
  BreadcrumbItem: Partial<
    Overwrite<BreadcrumbItemConfigBase, BreadcrumbItemConfigOverrides>
  >;
  Button: Partial<Overwrite<ButtonConfigBase, ButtonConfigOverrides>>;
  ButtonGroup: Partial<
    Overwrite<ButtonGroupConfigBase, ButtonGroupConfigOverrides>
  >;
  Calendar: Partial<Overwrite<CalendarConfigBase, CalendarConfigOverrides>>;
  Card: Partial<Overwrite<CardConfigBase, CardConfigOverrides>>;
  Carousel: Partial<Overwrite<CarouselConfigBase, CarouselConfigOverrides>>;
  CarouselSlide: Partial<
    Overwrite<CarouselSlideConfigBase, CarouselSlideConfigOverrides>
  >;
  ChartBar: Partial<Overwrite<ChartBarConfigBase, ChartBarConfigOverrides>>;
  ChartFunnel: Partial<
    Overwrite<ChartFunnelConfigBase, ChartFunnelConfigOverrides>
  >;
  ChartLegend: Partial<
    Overwrite<ChartLegendConfigBase, ChartLegendConfigOverrides>
  >;
  ChartLine: Partial<Overwrite<ChartLineConfigBase, ChartLineConfigOverrides>>;
  ChartPie: Partial<Overwrite<ChartPieConfigBase, ChartPieConfigOverrides>>;
  ChartScatter: Partial<
    Overwrite<ChartScatterConfigBase, ChartScatterConfigOverrides>
  >;
  ChartTooltip: Partial<
    Overwrite<ChartTooltipConfigBase, ChartTooltipConfigOverrides>
  >;
  Checkbox: Partial<Overwrite<CheckboxConfigBase, CheckboxConfigOverrides>>;
  Chip: Partial<Overwrite<ChipConfigBase, ChipConfigOverrides>>;
  ColorField: Partial<
    Overwrite<ColorFieldConfigBase, ColorFieldConfigOverrides>
  >;
  ColorPicker: Partial<
    Overwrite<ColorPickerConfigBase, ColorPickerConfigOverrides>
  >;
  DataTable: Partial<Overwrite<DataTableConfigBase, DataTableConfigOverrides>>;
  DateField: Partial<Overwrite<DateFieldConfigBase, DateFieldConfigOverrides>>;
  DatePicker: Partial<
    Overwrite<DatePickerConfigBase, DatePickerConfigOverrides>
  >;
  DateRangeField: Partial<
    Overwrite<DateRangeFieldConfigBase, DateRangeFieldConfigOverrides>
  >;
  DateRangePicker: Partial<
    Overwrite<DateRangePickerConfigBase, DateRangePickerConfigOverrides>
  >;
  DateTimeField: Partial<
    Overwrite<DateTimeFieldConfigBase, DateTimeFieldConfigOverrides>
  >;
  DateTimePicker: Partial<
    Overwrite<DateTimePickerConfigBase, DateTimePickerConfigOverrides>
  >;
  DateTimeRangeField: Partial<
    Overwrite<DateTimeRangeFieldConfigBase, DateTimeRangeFieldConfigOverrides>
  >;
  DateTimeRangePicker: Partial<
    Overwrite<DateTimeRangePickerConfigBase, DateTimeRangePickerConfigOverrides>
  >;
  Divider: Partial<Overwrite<DividerConfigBase, DividerConfigOverrides>>;
  Drawer: Partial<Overwrite<DrawerConfigBase, DrawerConfigOverrides>>;
  EmptyState: Partial<
    Overwrite<EmptyStateConfigBase, EmptyStateConfigOverrides>
  >;
  FileUpload: Partial<
    Overwrite<FileUploadConfigBase, FileUploadConfigOverrides>
  >;
  FormControl: Partial<
    Overwrite<FormControlConfigBase, FormControlConfigOverrides>
  >;
  FormField: Partial<Overwrite<FormFieldConfigBase, FormFieldConfigOverrides>>;
  Heading: Partial<Overwrite<HeadingConfigBase, HeadingConfigOverrides>>;
  Icon: Partial<Overwrite<IconConfigBase, IconConfigOverrides>>;
  Label: Partial<Overwrite<LabelConfigBase, LabelConfigOverrides>>;
  Link: Partial<Overwrite<LinkConfigBase, LinkConfigOverrides>>;
  List: Partial<Overwrite<ListConfigBase, ListConfigOverrides>>;
  Listbox: Partial<Overwrite<ListboxConfigBase, ListboxConfigOverrides>>;
  ListItem: Partial<Overwrite<ListItemConfigBase, ListItemConfigOverrides>>;
  ListSection: Partial<
    Overwrite<ListSectionConfigBase, ListSectionConfigOverrides>
  >;
  Menu: Partial<Overwrite<MenuConfigBase, MenuConfigOverrides>>;
  Modal: Partial<Overwrite<ModalConfigBase, ModalConfigOverrides>>;
  NumberField: Partial<
    Overwrite<NumberFieldConfigBase, NumberFieldConfigOverrides>
  >;
  OtpField: Partial<Overwrite<OtpFieldConfigBase, OtpFieldConfigOverrides>>;
  Pagination: Partial<
    Overwrite<PaginationConfigBase, PaginationConfigOverrides>
  >;
  PasswordField: Partial<
    Overwrite<PasswordFieldConfigBase, PasswordFieldConfigOverrides>
  >;
  Popover: Partial<Overwrite<PopoverConfigBase, PopoverConfigOverrides>>;
  Progress: Partial<Overwrite<ProgressConfigBase, ProgressConfigOverrides>>;
  QrCode: Partial<Overwrite<QrCodeConfigBase, QrCodeConfigOverrides>>;
  Radio: Partial<Overwrite<RadioConfigBase, RadioConfigOverrides>>;
  Rating: Partial<Overwrite<RatingConfigBase, RatingConfigOverrides>>;
  Resizable: Partial<Overwrite<ResizableConfigBase, ResizableConfigOverrides>>;
  ResizableHandle: Partial<
    Overwrite<ResizableHandleConfigBase, ResizableHandleConfigOverrides>
  >;
  ResizablePanel: Partial<
    Overwrite<ResizablePanelConfigBase, ResizablePanelConfigOverrides>
  >;
  RichTextEditor: Partial<
    Overwrite<RichTextEditorConfigBase, RichTextEditorConfigOverrides>
  >;
  Select: Partial<Overwrite<SelectConfigBase, SelectConfigOverrides>>;
  Sidebar: Partial<Overwrite<SidebarConfigBase, SidebarConfigOverrides>>;
  Skeleton: Partial<Overwrite<SkeletonConfigBase, SkeletonConfigOverrides>>;
  Slider: Partial<Overwrite<SliderConfigBase, SliderConfigOverrides>>;
  Snackbar: Partial<Overwrite<SnackbarConfigBase, SnackbarConfigOverrides>>;
  Spinner: Partial<Overwrite<SpinnerConfigBase, SpinnerConfigOverrides>>;
  Step: Partial<Overwrite<StepConfigBase, StepConfigOverrides>>;
  Stepper: Partial<Overwrite<StepperConfigBase, StepperConfigOverrides>>;
  StepperField: Partial<
    Overwrite<StepperFieldConfigBase, StepperFieldConfigOverrides>
  >;
  Switch: Partial<Overwrite<SwitchConfigBase, SwitchConfigOverrides>>;
  Tab: Partial<Overwrite<TabConfigBase, TabConfigOverrides>>;
  TabItem: Partial<Overwrite<TabItemConfigBase, TabItemConfigOverrides>>;
  Table: Partial<Overwrite<TableConfigBase, TableConfigOverrides>>;
  TabList: Partial<Overwrite<TabListConfigBase, TabListConfigOverrides>>;
  TabPanel: Partial<Overwrite<TabPanelConfigBase, TabPanelConfigOverrides>>;
  Tabs: Partial<Overwrite<TabsConfigBase, TabsConfigOverrides>>;
  Text: Partial<Overwrite<TextConfigBase, TextConfigOverrides>>;
  Textarea: Partial<Overwrite<TextareaConfigBase, TextareaConfigOverrides>>;
  TextField: Partial<Overwrite<TextFieldConfigBase, TextFieldConfigOverrides>>;
  TimeField: Partial<Overwrite<TimeFieldConfigBase, TimeFieldConfigOverrides>>;
  TimePanel: Partial<Overwrite<TimePanelConfigBase, TimePanelConfigOverrides>>;
  TimePicker: Partial<
    Overwrite<TimePickerConfigBase, TimePickerConfigOverrides>
  >;
  TimeRangeField: Partial<
    Overwrite<TimeRangeFieldConfigBase, TimeRangeFieldConfigOverrides>
  >;
  TimeRangePicker: Partial<
    Overwrite<TimeRangePickerConfigBase, TimeRangePickerConfigOverrides>
  >;
  ToggleGroup: Partial<
    Overwrite<ToggleGroupConfigBase, ToggleGroupConfigOverrides>
  >;
  ToggleItem: Partial<
    Overwrite<ToggleItemConfigBase, ToggleItemConfigOverrides>
  >;
  Tooltip: Partial<Overwrite<TooltipConfigBase, TooltipConfigOverrides>>;
}

/**
 * Per-component registry config (`classes`, `defaultProps`, `tokens`).
 */
export type BridgeUIComponentsConfig = Partial<BridgeUIComponentsRegistry>;

export interface BridgeUIOptions {
  components?: BridgeUIComponentsConfig;
  global?: Partial<BridgeUIGlobal>;
}

export const BRIDGE_UI_DEFAULT_GLOBAL: BridgeUIGlobal = {
  theme: "light",
  locale: "en-US",
  breakpoints: {},
  direction: "ltr",
  mobileBreakpoint: "sm",
  timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
};
