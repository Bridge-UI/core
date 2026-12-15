// ** Local Imports
import type {
  ActionFooterClasses,
  ActionFooterProps,
} from "@/Components/ActionFooter";
import type { AlertClasses, AlertProps } from "@/Components/Alert";
import type {
  AutocompleteClasses,
  AutocompleteProps,
} from "@/Components/Autocomplete";
import type { AvatarClasses, AvatarProps } from "@/Components/Avatar";
import type { BadgeClasses, BadgeProps } from "@/Components/Badge";
import type { ButtonClasses, ButtonProps } from "@/Components/Button";
import type {
  ButtonGroupClasses,
  ButtonGroupProps,
} from "@/Components/ButtonGroup";
import type { CardClasses, CardProps } from "@/Components/Card";
import type { CarouselClasses, CarouselProps } from "@/Components/Carousel";
import type { CarouselSlideClasses } from "@/Components/CarouselSlide";
import type { ChartBarProps } from "@/Components/ChartBar";
import type { ChartFunnelProps } from "@/Components/ChartFunnel";
import type {
  ChartLegendClasses,
  ChartLegendProps,
} from "@/Components/ChartLegend";
import type { ChartClasses, ChartLineProps } from "@/Components/ChartLine";
import type { ChartPieProps } from "@/Components/ChartPie";
import type { ChartScatterProps } from "@/Components/ChartScatter";
import type { ChartTooltipClasses } from "@/Components/ChartTooltip";
import type { CheckboxClasses, CheckboxProps } from "@/Components/Checkbox";
import type { ChipClasses, ChipProps } from "@/Components/Chip";
import type { DividerClasses, DividerProps } from "@/Components/Divider";
import type {
  EmptyStateClasses,
  EmptyStateProps,
} from "@/Components/EmptyState";
import type {
  FileUploadClasses,
  FileUploadProps,
} from "@/Components/FileUpload";
import type { HeadingClasses, HeadingProps } from "@/Components/Heading";
import type { IconProps } from "@/Components/Icon";
import type { LabelClasses, LabelProps } from "@/Components/Label";
import type { LinkClasses, LinkProps } from "@/Components/Link";
import type { ListClasses, ListProps } from "@/Components/List";
import type { ListItemClasses, ListItemProps } from "@/Components/ListItem";
import type { ListSectionClasses } from "@/Components/ListSection";
import type { MenuClasses, MenuProps } from "@/Components/Menu";
import type { ModalClasses, ModalProps } from "@/Components/Modal";
import type {
  NumberFieldClasses,
  NumberFieldProps,
} from "@/Components/NumberField";
import type { OtpFieldClasses, OtpFieldProps } from "@/Components/OtpField";
import type {
  PasswordFieldClasses,
  PasswordFieldProps,
} from "@/Components/PasswordField";
import type { PopoverClasses, PopoverProps } from "@/Components/Popover";
import type { ProgressClasses, ProgressProps } from "@/Components/Progress";
import type { QrCodeClasses, QrCodeProps } from "@/Components/QrCode";
import type { RadioClasses, RadioProps } from "@/Components/Radio";
import type {
  ResizableClasses,
  ResizableProps,
} from "@/Components/Resizable/resizable.types";
import type {
  ResizableHandleClasses,
  ResizableHandleProps,
} from "@/Components/ResizableHandle/resizableHandle.types";
import type {
  ResizablePanelClasses,
  ResizablePanelProps,
} from "@/Components/ResizablePanel/resizablePanel.types";
import type {
  RichTextEditorClasses,
  RichTextEditorProps,
} from "@/Components/RichTextEditor/richTextEditor.types";
import type { SelectClasses, SelectProps } from "@/Components/Select";
import type {
  SidebarClasses,
  SidebarInsetClasses,
  SidebarProps,
  SidebarProviderClasses,
  SidebarProviderProps,
} from "@/Components/Sidebar";
import type { SkeletonClasses, SkeletonProps } from "@/Components/Skeleton";
import type { SliderClasses, SliderProps } from "@/Components/Slider";
import type { SnackbarClasses, SnackbarProps } from "@/Components/Snackbar";
import type { SpinnerClasses, SpinnerProps } from "@/Components/Spinner";
import type {
  StepperFieldClasses,
  StepperFieldProps,
} from "@/Components/StepperField";
import type { SwitchClasses, SwitchProps } from "@/Components/Switch";
import type { TextClasses, TextProps } from "@/Components/Text";
import type { TextareaClasses, TextareaProps } from "@/Components/Textarea";
import type { TextFieldClasses, TextFieldProps } from "@/Components/TextField";

declare module "@bridge-ui/core/Config" {
  interface ActionFooterConfigOverrides {
    classes: ActionFooterClasses;
    defaultProps: Partial<
      Pick<ActionFooterProps, "color" | "applyVariant" | "cancelVariant">
    >;
  }

  interface AlertConfigOverrides {
    classes: AlertClasses;
    defaultProps: Partial<
      Pick<AlertProps, "color" | "shadow" | "padding" | "rounded" | "variant">
    >;
  }

  interface AutocompleteConfigOverrides {
    classes: AutocompleteClasses;
    defaultProps: Partial<
      Pick<
        AutocompleteProps,
        | "size"
        | "color"
        | "rounded"
        | "variant"
        | "showFooter"
        | "showErrorIcon"
        | "hideErrorMessage"
        | "showDescriptionOnError"
      >
    >;
  }

  interface AvatarConfigOverrides {
    classes: AvatarClasses;
    defaultProps: Partial<Pick<AvatarProps, "size" | "color" | "rounded">>;
  }

  interface BadgeConfigOverrides {
    classes: BadgeClasses;
    defaultProps: Partial<
      Pick<BadgeProps, "size" | "color" | "density" | "rounded" | "variant">
    >;
  }

  interface ButtonConfigOverrides {
    classes: ButtonClasses;
    defaultProps: Partial<
      Pick<ButtonProps, "size" | "color" | "density" | "rounded" | "variant">
    >;
  }

  interface ButtonGroupConfigOverrides {
    classes: ButtonGroupClasses;
    defaultProps: Partial<
      Pick<
        ButtonGroupProps,
        | "full"
        | "size"
        | "color"
        | "density"
        | "rounded"
        | "variant"
        | "separator"
        | "orientation"
      >
    >;
  }

  interface CardConfigOverrides {
    classes: CardClasses;
    defaultProps: Partial<
      Pick<CardProps, "shadow" | "padding" | "rounded" | "variant">
    >;
  }

  interface CarouselConfigOverrides {
    classes: CarouselClasses;
    defaultProps: Partial<
      Pick<
        CarouselProps,
        | "gap"
        | "loop"
        | "size"
        | "autoPlay"
        | "indicators"
        | "orientation"
        | "defaultIndex"
        | "slidesPerView"
      >
    >;
  }

  interface CarouselSlideConfigOverrides {
    classes: CarouselSlideClasses;
  }

  interface ChartBarConfigOverrides {
    classes: ChartClasses;
    defaultProps: Partial<
      Pick<
        ChartBarProps,
        | "size"
        | "height"
        | "labels"
        | "radius"
        | "palette"
        | "animation"
        | "orientation"
      >
    >;
  }

  interface ChartFunnelConfigOverrides {
    classes: ChartClasses;
    defaultProps: Partial<
      Pick<
        ChartFunnelProps,
        | "size"
        | "sort"
        | "align"
        | "height"
        | "labels"
        | "palette"
        | "animation"
        | "labelPosition"
      >
    >;
  }

  interface ChartLegendConfigOverrides {
    classes: ChartLegendClasses;
    defaultProps: Partial<
      Pick<
        ChartLegendProps,
        "align" | "position" | "showValue" | "interactive" | "showPercent"
      >
    >;
  }

  interface ChartLineConfigOverrides {
    classes: ChartClasses;
    defaultProps: Partial<
      Pick<
        ChartLineProps,
        | "area"
        | "size"
        | "step"
        | "curve"
        | "height"
        | "labels"
        | "palette"
        | "animation"
        | "showPoints"
      >
    >;
  }

  interface ChartPieConfigOverrides {
    classes: ChartClasses;
    defaultProps: Partial<
      Pick<
        ChartPieProps,
        | "size"
        | "height"
        | "labels"
        | "palette"
        | "variant"
        | "minAngle"
        | "animation"
        | "thickness"
        | "labelPosition"
      >
    >;
  }

  interface ChartScatterConfigOverrides {
    classes: ChartClasses;
    defaultProps: Partial<
      Pick<
        ChartScatterProps,
        | "size"
        | "height"
        | "palette"
        | "animation"
        | "bubbleSize"
        | "symbolSize"
      >
    >;
  }

  interface ChartTooltipConfigOverrides {
    classes: ChartTooltipClasses;
  }

  interface CheckboxConfigOverrides {
    classes: CheckboxClasses;
    defaultProps: Partial<
      Pick<
        CheckboxProps,
        "size" | "color" | "rounded" | "variant" | "hideErrorMessage"
      >
    >;
  }

  interface ChipConfigOverrides {
    classes: ChipClasses;
    defaultProps: Partial<Pick<ChipProps, "size">>;
  }

  interface DividerConfigOverrides {
    classes: DividerClasses;
    defaultProps: Partial<Pick<DividerProps, "color" | "orientation">>;
  }

  interface EmptyStateConfigOverrides {
    classes: EmptyStateClasses;
    defaultProps: Partial<
      Pick<EmptyStateProps, "size" | "align" | "titleAs" | "mediaDecorative">
    >;
  }

  interface FileUploadConfigOverrides {
    classes: FileUploadClasses;
    defaultProps: Partial<
      Pick<
        FileUploadProps,
        "size" | "color" | "rounded" | "variant" | "multiple" | "orientation"
      >
    >;
  }

  interface HeadingConfigOverrides {
    classes: HeadingClasses;
    defaultProps: Partial<
      Pick<HeadingProps, "size" | "color" | "weight" | "variant">
    >;
  }

  interface IconConfigOverrides {
    defaultProps: Partial<Pick<IconProps, "size">>;
  }

  interface LabelConfigOverrides {
    classes: LabelClasses;
    defaultProps: Partial<Pick<LabelProps, "size" | "required">>;
  }

  interface LinkConfigOverrides {
    classes: LinkClasses;
    defaultProps: Partial<Pick<LinkProps, "size" | "color" | "underline">>;
  }

  interface ListConfigOverrides {
    classes: ListClasses;
    defaultProps: Partial<Pick<ListProps, "size">>;
  }

  interface ListItemConfigOverrides {
    classes: ListItemClasses;
    defaultProps: Partial<Pick<ListItemProps, "role" | "selectedIcon">>;
  }

  interface ListSectionConfigOverrides {
    classes: ListSectionClasses;
  }

  interface MenuConfigOverrides {
    classes: MenuClasses;
    defaultProps: Partial<Pick<MenuProps, "shadow" | "rounded">>;
  }

  interface ModalConfigOverrides {
    classes: ModalClasses;
    defaultProps: Partial<
      Pick<ModalProps, "blur" | "size" | "align" | "teleportTo" | "transition">
    >;
  }

  interface NumberFieldConfigOverrides {
    classes: NumberFieldClasses;
    defaultProps: Partial<
      Pick<
        NumberFieldProps,
        | "size"
        | "color"
        | "rounded"
        | "variant"
        | "showErrorIcon"
        | "controlVariant"
        | "hideErrorMessage"
        | "showDescriptionOnError"
      >
    >;
  }

  interface OtpFieldConfigOverrides {
    classes: OtpFieldClasses;
    defaultProps: Partial<
      Pick<
        OtpFieldProps,
        | "size"
        | "type"
        | "color"
        | "length"
        | "rounded"
        | "variant"
        | "hideErrorMessage"
        | "showDescriptionOnError"
      >
    >;
  }

  interface PasswordFieldConfigOverrides {
    classes: PasswordFieldClasses;
    defaultProps: Partial<
      Pick<
        PasswordFieldProps,
        | "size"
        | "color"
        | "rounded"
        | "variant"
        | "showErrorIcon"
        | "hideErrorMessage"
        | "showDescriptionOnError"
      >
    >;
  }

  interface PopoverConfigOverrides {
    classes: PopoverClasses;
    defaultProps: Partial<Pick<PopoverProps, "arrow" | "shadow" | "rounded">>;
  }

  interface ProgressConfigOverrides {
    classes: ProgressClasses;
    defaultProps: Partial<
      Pick<ProgressProps, "size" | "color" | "rounded" | "variant">
    >;
  }

  interface QrCodeConfigOverrides {
    classes: QrCodeClasses;
    defaultProps: Partial<
      Pick<QrCodeProps, "size" | "rounded" | "bordered" | "errorLevel">
    >;
  }

  interface RadioConfigOverrides {
    classes: RadioClasses;
    defaultProps: Partial<
      Pick<
        RadioProps,
        "size" | "color" | "rounded" | "variant" | "hideErrorMessage"
      >
    >;
  }

  interface ResizableConfigOverrides {
    classes: ResizableClasses;
    defaultProps: Partial<
      Pick<ResizableProps, "disabled" | "orientation" | "keyboardStep">
    >;
  }

  interface ResizableHandleConfigOverrides {
    classes: ResizableHandleClasses;
    defaultProps: Partial<Pick<ResizableHandleProps, "disabled" | "hideGrip">>;
  }

  interface ResizablePanelConfigOverrides {
    classes: ResizablePanelClasses;
    defaultProps: Partial<
      Pick<
        ResizablePanelProps,
        "maxSize" | "minSize" | "collapsible" | "collapsedSize"
      >
    >;
  }

  interface RichTextEditorConfigOverrides {
    classes: RichTextEditorClasses;
    defaultProps: Partial<
      Pick<
        RichTextEditorProps,
        | "size"
        | "color"
        | "format"
        | "rounded"
        | "variant"
        | "showErrorIcon"
        | "hideErrorMessage"
        | "showDescriptionOnError"
      >
    >;
  }

  interface SnackbarConfigOverrides {
    classes: SnackbarClasses;
    defaultProps: Partial<
      Pick<
        SnackbarProps,
        | "color"
        | "padding"
        | "rounded"
        | "duration"
        | "position"
        | "teleportTo"
        | "transition"
        | "closeButton"
        | "progressbar"
      >
    >;
  }

  interface SelectConfigOverrides {
    classes: SelectClasses;
    defaultProps: Partial<
      Pick<
        SelectProps,
        | "size"
        | "color"
        | "rounded"
        | "variant"
        | "showFooter"
        | "showErrorIcon"
        | "hideErrorMessage"
        | "showDescriptionOnError"
      >
    >;
  }

  interface SidebarConfigOverrides {
    classes: SidebarClasses & SidebarInsetClasses & SidebarProviderClasses;
    defaultProps: Partial<
      Pick<SidebarProps, "side" | "variant" | "ariaLabel" | "collapsible"> &
        Pick<SidebarProviderProps, "open" | "defaultOpen">
    >;
  }

  interface SkeletonConfigOverrides {
    classes: SkeletonClasses;
    defaultProps: Partial<Pick<SkeletonProps, "rounded">>;
  }

  interface SliderConfigOverrides {
    classes: SliderClasses;
    defaultProps: Partial<
      Pick<
        SliderProps,
        | "max"
        | "min"
        | "size"
        | "step"
        | "color"
        | "rounded"
        | "showStops"
        | "showTooltip"
        | "hideErrorMessage"
        | "showDescriptionOnError"
      >
    >;
  }

  interface SpinnerConfigOverrides {
    classes: SpinnerClasses;
    defaultProps: Partial<
      Pick<
        SpinnerProps,
        | "size"
        | "color"
        | "variant"
        | "thickness"
        | "enableTrack"
        | "disableShrink"
      >
    >;
  }

  interface StepperFieldConfigOverrides {
    classes: StepperFieldClasses;
    defaultProps: Partial<
      Pick<
        StepperFieldProps,
        | "size"
        | "color"
        | "rounded"
        | "variant"
        | "showErrorIcon"
        | "controlVariant"
        | "hideErrorMessage"
        | "showDescriptionOnError"
      >
    >;
  }

  interface SwitchConfigOverrides {
    classes: SwitchClasses;
    defaultProps: Partial<
      Pick<
        SwitchProps,
        "size" | "color" | "rounded" | "variant" | "hideErrorMessage"
      >
    >;
  }

  interface TextConfigOverrides {
    classes: TextClasses;
    defaultProps: Partial<
      Pick<TextProps, "size" | "color" | "weight" | "variant">
    >;
  }

  interface TextareaConfigOverrides {
    classes: TextareaClasses;
    defaultProps: Partial<
      Pick<
        TextareaProps,
        | "size"
        | "color"
        | "resize"
        | "rounded"
        | "variant"
        | "autosize"
        | "showErrorIcon"
        | "hideErrorMessage"
        | "showDescriptionOnError"
      >
    >;
  }

  interface TextFieldConfigOverrides {
    classes: TextFieldClasses;
    defaultProps: Partial<
      Pick<
        TextFieldProps,
        | "size"
        | "color"
        | "rounded"
        | "variant"
        | "showErrorIcon"
        | "hideErrorMessage"
        | "showDescriptionOnError"
      >
    >;
  }
}
