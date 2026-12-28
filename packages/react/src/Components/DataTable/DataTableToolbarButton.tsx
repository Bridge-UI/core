// ** External Imports
import type { KeyboardEvent, ReactNode } from "react";

// ** Local Imports
import type { IconSource } from "@/Adapters/Icon";
import { Button } from "@/Components/Button";
import type { ButtonProps } from "@/Components/Button/button.types";
import { useDataTableToolbarButton } from "@/Components/DataTable/hooks/useDataTableToolbarButton";
import { Tooltip } from "@/Components/Tooltip";

/**
 * Internal outlined toolbar control: icon and label, or only the icon with
 * a tooltip in a narrow toolbar. Not part of the public API.
 */
export function DataTableToolbarButton({
  icon,
  size,
  label,
  endIcon,
  onClick,
  children,
  onKeyDown,
  buttonProps,
}: {
  buttonProps?: Partial<
    Omit<
      Extract<ButtonProps, { as?: "button" }>,
      "icon" | "onClick" | "children" | "onKeyDown"
    >
  >;
  children?: ReactNode;
  endIcon?: IconSource;
  icon: IconSource;
  label: string;
  onClick?: () => void;
  onKeyDown?: (event: KeyboardEvent<HTMLElement>) => void;
  size?: ButtonProps["size"];
}) {
  const { labelRef, tooltipShow, onTooltipShowChange } =
    useDataTableToolbarButton();

  return (
    <Tooltip
      content={label}
      show={tooltipShow}
      onShowChange={onTooltipShowChange}
      slots={{
        trigger: (
          <Button
            size={size}
            color="dark"
            type="button"
            startIcon={icon}
            endIcon={endIcon}
            variant="outline"
            onClick={onClick}
            onKeyDown={onKeyDown}
            {...buttonProps}
            classes={{
              root: "@max-xl/toolbar:px-2",
              endIcon: "hidden @xl/toolbar:inline-flex",
            }}
          >
            <span ref={labelRef} className="sr-only @xl/toolbar:not-sr-only">
              {label}
            </span>

            {children}
          </Button>
        ),
      }}
    />
  );
}
