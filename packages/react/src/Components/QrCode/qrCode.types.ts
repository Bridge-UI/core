// ** External Imports
import type {
  ButtonHTMLAttributes,
  HTMLAttributes,
  ImgHTMLAttributes,
  ReactNode,
} from "react";

// ** Core Imports
import type { QrCodeErrorLevel, QrCodeStatus } from "@bridge-ui/core/Domain";
import type { QrCodeRounded } from "@bridge-ui/core/Tokens";
import type { MergeHtmlProps, MergeProps } from "@bridge-ui/core/Utils";

// ** Local Imports
import type { ButtonOwnProps } from "@/Components/Button";
import type { SkeletonProps } from "@/Components/Skeleton";

export interface QrCodeRoundedOverrides {}

/**
 * Props accepted by the refresh button, pinned to the native `button` element.
 */
type QrCodeRefreshButtonProps = Partial<
  MergeHtmlProps<
    Omit<ButtonOwnProps, "as">,
    ButtonHTMLAttributes<HTMLButtonElement>
  >
>;

export interface QrCodeCallbacks {
  /**
   * Called when the refresh button is pressed. Shows the button while
   * `status` is `expired`.
   */
  onRefresh?: () => void;
}

export interface QrCodeClasses {
  /**
   * The classes to apply to the code (the element with `role="img"`).
   */
  code?: string;

  /**
   * The classes to apply to the center icon.
   */
  icon?: string;

  /**
   * The classes to apply to the expired overlay.
   */
  overlay?: string;

  /**
   * The classes to apply to the root (the frame).
   */
  root?: string;

  /**
   * The classes to apply to the loading `Skeleton`.
   */
  skeleton?: string;
}

export interface QrCodeCustomProps {
  /**
   * Props forwarded to the code (the element with `role="img"`).
   *
   * @default undefined
   */
  code?: HTMLAttributes<HTMLDivElement>;

  /**
   * Props forwarded to the center icon image.
   *
   * @default undefined
   */
  icon?: ImgHTMLAttributes<HTMLImageElement>;

  /**
   * Props forwarded to the expired overlay.
   *
   * @default undefined
   */
  overlay?: HTMLAttributes<HTMLDivElement>;

  /**
   * Props forwarded to the refresh `Button`.
   *
   * @default undefined
   */
  refreshButton?: QrCodeRefreshButtonProps;

  /**
   * Props forwarded to the root element.
   *
   * @default undefined
   */
  root?: HTMLAttributes<HTMLDivElement>;

  /**
   * Props forwarded to the loading `Skeleton`.
   *
   * @default undefined
   */
  skeleton?: Partial<SkeletonProps>;
}

export interface QrCodeOwnProps {
  /**
   * Background of the code and the frame. Stays light in the dark theme so
   * cameras can read it.
   *
   * @default "#fff"
   */
  background?: string;

  /**
   * Draws the frame border. Turn off to embed the code in a custom container.
   *
   * @default true
   */
  bordered?: boolean;

  /**
   * The classes to apply to the QR code parts.
   *
   * @default undefined
   */
  classes?: QrCodeClasses;

  /**
   * Color of the dark modules. Keep a high contrast with `background`.
   *
   * @default "#000"
   */
  color?: string;

  /**
   * Extra props for internal parts (`root`, `code`, `icon`, `overlay`,
   * `skeleton`, `refreshButton`).
   *
   * @default undefined
   */
  customProps?: QrCodeCustomProps;

  /**
   * Error correction level. Use `H` with `icon`.
   *
   * @default "M"
   */
  errorLevel?: QrCodeErrorLevel;

  /**
   * Image URL drawn in the center of the code.
   *
   * @default undefined
   */
  icon?: string;

  /**
   * Size of the center icon in px.
   *
   * @default size / 5
   */
  iconSize?: number;

  /**
   * Accessible name of the code. Show the content next to it as well (a copy
   * field), since the code alone is not readable by everyone.
   */
  label: string;

  /**
   * The roundedness of the frame.
   *
   * @default "xl"
   */
  rounded?: MergeProps<QrCodeRounded, QrCodeRoundedOverrides>;

  /**
   * Size of the code in px, without the quiet zone around it.
   *
   * @default 160
   */
  size?: number;

  /**
   * Named slots for the expired overlay and the loading placeholder.
   *
   * @default undefined
   */
  slots?: QrCodeSlots;

  /**
   * Display state. `loading` shows a `Skeleton`; `expired` dims the code and
   * shows an overlay. A missing `value` is always `loading`.
   *
   * @default "active"
   */
  status?: QrCodeStatus;

  /**
   * Content encoded in the code. `null` or empty renders the loading state.
   * A value too long for a QR code at `errorLevel` renders an empty frame.
   *
   * @default undefined
   */
  value?: null | string;
}

export interface QrCodeSlots {
  /**
   * Content of the expired overlay, in place of the text and refresh button.
   */
  expired?: ReactNode;

  /**
   * Placeholder while loading, in place of the `Skeleton`.
   */
  loading?: ReactNode;
}

export type QrCodeProps = MergeHtmlProps<
  QrCodeOwnProps & QrCodeCallbacks,
  HTMLAttributes<HTMLDivElement>
>;
