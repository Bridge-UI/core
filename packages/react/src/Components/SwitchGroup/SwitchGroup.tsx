// ** Local Imports
import { SwitchGroupContext } from "@/Components/FormControl/controlGroup.context";
import { ControlGroupFrame } from "@/Components/FormControl/ControlGroupFrame";
import { useSwitchGroup } from "@/Components/SwitchGroup/hooks/useSwitchGroup";
import type { SwitchGroupProps } from "@/Components/SwitchGroup/switchGroup.types";

function SwitchGroup(props: SwitchGroupProps) {
  const { children, rootBind, contextValue } = useSwitchGroup(props);

  return (
    <ControlGroupFrame {...rootBind}>
      <SwitchGroupContext.Provider value={contextValue}>
        {children}
      </SwitchGroupContext.Provider>
    </ControlGroupFrame>
  );
}

export default SwitchGroup;
