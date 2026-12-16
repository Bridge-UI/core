// ** External Imports
import {
  computed,
  toValue,
  type ComputedRef,
  type MaybeRefOrGetter,
} from "vue";

// ** Core Imports
import {
  inheritControlGroupProps,
  type ControlGroupInheritedProps,
  type ControlGroupInheritedState,
} from "@bridge-ui/core/Domain";

/**
 * Returns the props of a control merged with the state of its group. `resolve`
 * adds the props of an option that holds a value. Without a group, the props
 * are returned unchanged.
 */
export function useControlGroupProps<
  TProps extends ControlGroupInheritedProps,
  TContext extends ControlGroupInheritedState<TProps>,
>(
  group: null | ComputedRef<TContext>,
  props: MaybeRefOrGetter<TProps>,
  resolve: (context: TContext, props: TProps) => object,
) {
  return computed((): TProps => {
    const currentProps = toValue(props);

    if (!group) {
      return currentProps;
    }

    return {
      ...inheritControlGroupProps(currentProps, group.value),
      ...resolve(group.value, currentProps),
    };
  });
}
