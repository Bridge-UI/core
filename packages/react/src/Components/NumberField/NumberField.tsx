// ** Local Imports
import { useNumberField } from "@/Components/NumberField/hooks/useNumberField";
import type { NumberFieldProps } from "@/Components/NumberField/numberField.types";
import { StepperField } from "@/Components/StepperField";

function NumberField(props: NumberFieldProps) {
  const { stepperFieldProps } = useNumberField(props);

  return <StepperField {...stepperFieldProps} />;
}

export default NumberField;
