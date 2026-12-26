// ** External Imports
import { isUndefined } from "es-toolkit/compat";
import { useCallback, useRef, useState } from "react";

/**
 * A DataTable value that the table keeps itself while its prop is not bound.
 * `apply` reports the next value and stores it when unbound. `read` gives the
 * latest value inside callbacks, before React renders it.
 */
export function useDataTableValue<V>(
  value: V | undefined,
  onChange: undefined | ((next: V) => void),
  initial: V,
) {
  const [uncontrolled, setUncontrolled] = useState<V>(initial);

  const uncontrolledRef = useRef(uncontrolled);
  const bindingRef = useRef({ value, onChange });

  uncontrolledRef.current = uncontrolled;
  bindingRef.current = { value, onChange };

  const read = useCallback((): V => {
    const bound = bindingRef.current.value;

    if (!isUndefined(bound)) {
      return bound;
    }

    return uncontrolledRef.current;
  }, []);

  const apply = useCallback((next: V) => {
    bindingRef.current.onChange?.(next);

    if (isUndefined(bindingRef.current.value)) {
      uncontrolledRef.current = next;
      setUncontrolled(next);
    }
  }, []);

  return {
    read,
    apply,
    value: isUndefined(value) ? uncontrolled : value,
  };
}

/**
 * What {@link useDataTableValue} returns.
 */
export type DataTableValue<V> = ReturnType<typeof useDataTableValue<V>>;
