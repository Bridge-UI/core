// ** Core Imports
import { cn } from "@bridge-ui/core/Utils";

// ** Local Imports
import { useResolveMessage } from "@/Adapters/I18n";
import { TextField } from "@/Components/TextField";
import type { TextFieldProps } from "@/Components/TextField/textField.types";

/**
 * Internal toolbar search field. Not part of the public API.
 */
export function DataTableSearch({
  size,
  value,
  onChange,
  fieldProps,
}: {
  fieldProps?: Partial<Omit<TextFieldProps, "value" | "onChange">>;
  onChange: (query: string) => void;
  size?: TextFieldProps["size"];
  value: string;
}) {
  const resolveMessage = useResolveMessage();

  return (
    <TextField
      size={size}
      value={value}
      hideErrorMessage
      startIcon="search"
      aria-label={resolveMessage("Search")}
      placeholder={resolveMessage("Search")}
      {...fieldProps}
      onChange={(event) => {
        onChange(event.target.value);
      }}
      classes={{
        ...fieldProps?.classes,
        root: cn("w-52 max-w-full", fieldProps?.classes?.root),
      }}
    />
  );
}
