// ** External Imports
import { useRef, type MouseEvent } from "react";

// ** Core Imports
import { activateControlCard } from "@bridge-ui/core/Runtime";

// ** Local Imports
import FormControlLabel from "@/Components/FormControl/FormControlLabel";
import type { FormControlProps } from "@/Components/FormControl/formControl.types";
import type { UseFormControlReturn } from "@/Components/FormControl/hooks/useFormControl";
import { hasNamedSlot, hasSlotOrProp } from "@/Utils";

type FormControlComponentProps = Required<
  Pick<FormControlProps, "field" | "children">
>;

function FormControl({ field, children }: FormControlComponentProps) {
  const activatingCard = useRef(false);
  const api: UseFormControlReturn = field;

  function onClick(event: MouseEvent<HTMLDivElement>) {
    if (activatingCard.current) {
      return;
    }

    api.rootBind.onClick?.(event);

    if (
      api.isCard &&
      !api.isDisabled &&
      !api.isReadonly &&
      !event.defaultPrevented
    ) {
      activatingCard.current = true;
      try {
        activateControlCard(event.currentTarget, event.target, api.controlId);
      } finally {
        activatingCard.current = false;
      }
    }
  }

  return (
    <div
      {...api.rootBind}
      data-invalid={api.invalidated || undefined}
      aria-disabled={api.isDisabled || undefined}
      aria-readonly={api.isReadonly || undefined}
      onClick={api.isCard ? onClick : api.rootBind.onClick}
    >
      <div {...api.rowBind}>
        <FormControlLabel api={api} name="startLabel" />

        {children}

        <FormControlLabel api={api} name="endLabel" />
      </div>

      {!api.hidesDescription &&
        hasSlotOrProp(api.slots, "description", api.merged.description) && (
          <p {...api.descriptionBind}>
            {hasNamedSlot(api.slots, "description")
              ? api.slots?.description
              : api.merged.description}
          </p>
        )}

      {!api.merged.hideErrorMessage && (
        <p
          {...api.errorMessageBind}
          aria-hidden={api.showErrorMessageContent ? undefined : true}
        >
          {api.showErrorMessageContent &&
            (hasNamedSlot(api.slots, "errorMessage")
              ? api.slots?.errorMessage
              : api.merged.errorMessage)}
        </p>
      )}
    </div>
  );
}

export default FormControl;
