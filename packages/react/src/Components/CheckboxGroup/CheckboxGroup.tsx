// ** Local Imports
import type { CheckboxGroupProps } from "@/Components/CheckboxGroup/checkboxGroup.types";
import { useCheckboxGroup } from "@/Components/CheckboxGroup/hooks/useCheckboxGroup";
import { CheckboxGroupContext } from "@/Components/FormControl/controlGroup.context";
import { ControlGroupFrame } from "@/Components/FormControl/ControlGroupFrame";

function CheckboxGroup(props: CheckboxGroupProps) {
  const { children, rootBind, contextValue } = useCheckboxGroup(props);

  return (
    <ControlGroupFrame {...rootBind}>
      <CheckboxGroupContext.Provider value={contextValue}>
        {children}
      </CheckboxGroupContext.Provider>
    </ControlGroupFrame>
  );
}

export default CheckboxGroup;
