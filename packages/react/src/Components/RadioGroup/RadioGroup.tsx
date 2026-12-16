// ** Local Imports
import { RadioGroupContext } from "@/Components/FormControl/controlGroup.context";
import { ControlGroupFrame } from "@/Components/FormControl/ControlGroupFrame";
import { useRadioGroup } from "@/Components/RadioGroup/hooks/useRadioGroup";
import type { RadioGroupProps } from "@/Components/RadioGroup/radioGroup.types";

function RadioGroup(props: RadioGroupProps) {
  const { children, rootBind, contextValue } = useRadioGroup(props);

  return (
    <ControlGroupFrame {...rootBind}>
      <RadioGroupContext.Provider value={contextValue}>
        {children}
      </RadioGroupContext.Provider>
    </ControlGroupFrame>
  );
}

export default RadioGroup;
