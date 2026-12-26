// ** External Imports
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

    if (bound !== undefined) {
      return bound;
    }

    return uncontrolledRef.current;
  }, []);

  const apply = useCallback((next: V) => {
    bindingRef.current.onChange?.(next);

    if (bindingRef.current.value === undefined) {
      uncontrolledRef.current = next;
      setUncontrolled(next);
    }
  }, []);

  return {
    read,
    apply,
    value: value !== undefined ? value : uncontrolled,
  };
}

/**
 * What {@link useDataTableValue} returns.
 */
export type DataTableValue<V> = ReturnType<typeof useDataTableValue<V>>;
