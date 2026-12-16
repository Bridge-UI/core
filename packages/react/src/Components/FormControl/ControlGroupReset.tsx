// ** External Imports
import type { ReactNode } from "react";

// ** Local Imports
import {
  CheckboxGroupContext,
  RadioGroupContext,
  SwitchGroupContext,
} from "@/Components/FormControl/controlGroup.context";

/**
 * Renders controls that must not join the group around them, such as the ones
 * internal to a component.
 */
export function ControlGroupReset({ children }: { children: ReactNode }) {
  return (
    <RadioGroupContext.Provider value={null}>
      <SwitchGroupContext.Provider value={null}>
        <CheckboxGroupContext.Provider value={null}>
          {children}
        </CheckboxGroupContext.Provider>
      </SwitchGroupContext.Provider>
    </RadioGroupContext.Provider>
  );
}
