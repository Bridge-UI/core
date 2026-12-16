// ** Local Imports
import { useResolveMessage } from "@/Adapters/I18n";
import { Checkbox } from "@/Components/Checkbox";
import type { CheckboxProps } from "@/Components/Checkbox/checkbox.types";
import type { DataTableCustomProps } from "@/Components/DataTable/dataTable.types";
import { ControlGroupReset } from "@/Components/FormControl/ControlGroupReset";
import { Radio } from "@/Components/Radio";
import { derived } from "@/Utils";

/**
 * Internal row / page selection control. Not part of the public API.
 */
export function DataTableSelection({
  kind,
  name,
  size,
  value,
  checked,
  multiple,
  onChange,
  radioProps,
  checkboxProps,
  indeterminate,
}: {
  checkboxProps?: DataTableCustomProps["checkbox"];
  checked: boolean;
  indeterminate?: boolean;
  kind: "row" | "page";
  multiple?: boolean;
  name?: string;
  onChange: (checked: boolean) => void;
  radioProps?: DataTableCustomProps["radio"];
  size: CheckboxProps["size"];
  value?: string;
}) {
  const resolveMessage = useResolveMessage();

  const ariaLabel = derived(() => {
    if (kind === "page") {
      return resolveMessage("Select all rows");
    }

    return resolveMessage("Select row");
  });

  if (kind === "page" || multiple) {
    return (
      <ControlGroupReset>
        <Checkbox
          size={size}
          hideErrorMessage
          variant="default"
          checked={checked}
          aria-label={ariaLabel}
          indeterminate={indeterminate}
          {...checkboxProps}
          onChange={(event) => {
            onChange(event.currentTarget.checked);
          }}
        />
      </ControlGroupReset>
    );
  }

  return (
    <ControlGroupReset>
      <Radio
        size={size}
        name={name}
        value={value}
        hideErrorMessage
        variant="default"
        checked={checked}
        aria-label={ariaLabel}
        {...radioProps}
        onChange={() => {
          onChange(true);
        }}
      />
    </ControlGroupReset>
  );
}
