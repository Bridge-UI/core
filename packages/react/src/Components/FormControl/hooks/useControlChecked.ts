// ** External Imports
import { isNil } from "es-toolkit/compat";
import { useEffect, useRef, useState } from "react";

// ** Local Imports
import { derived } from "@/Utils";

/**
 * Holds the checked state of a control, controlled by `checked` when it is set.
 * `fieldRef` goes on the element that wraps the input.
 */
export function useControlChecked(props: {
  checked?: boolean;
  defaultChecked?: boolean;
}) {
  const [uncontrolledChecked, setUncontrolledChecked] = useState(() => {
    return Boolean(props.defaultChecked);
  });

  const fieldRef = useRef<HTMLLabelElement>(null);

  const isControlled = derived(() => {
    return !isNil(props.checked);
  });

  const checked = derived(() => {
    if (isControlled) {
      return Boolean(props.checked);
    }

    return uncontrolledChecked;
  });

  // A form reset goes back to this value, so the displayed state stays right.
  useEffect(() => {
    const input = fieldRef.current?.querySelector("input");

    if (input) {
      input.defaultChecked = checked;
    }
  }, [checked]);

  return { checked, fieldRef, isControlled, setUncontrolledChecked };
}
