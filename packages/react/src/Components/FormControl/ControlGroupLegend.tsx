// ** Local Imports
import { useLabel } from "@/Components/Label";
import type { LabelProps } from "@/Components/Label/label.types";

/**
 * Legend of a control group, with the look of a `Label`.
 */
export function ControlGroupLegend(props: LabelProps) {
  const { merged, children, rootBind, requiredBind } = useLabel(props, {
    size: "md",
  });

  return (
    <legend className={rootBind.className}>
      {children}

      {merged.required && <span {...requiredBind}>*</span>}
    </legend>
  );
}
