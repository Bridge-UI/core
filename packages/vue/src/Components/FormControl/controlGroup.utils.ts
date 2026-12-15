// ** External Imports
import type { InputHTMLAttributes } from "vue";

export function getControlGroupName(name: string | undefined, id: string) {
  return name ?? `bridge-control-group-${id.replace(/[^a-zA-Z0-9_-]/g, "")}`;
}

export function mergeControlGroupDescriptionIds(
  ...ids: Array<string | undefined>
) {
  const uniqueIds = new Set(
    ids.flatMap((id) => {
      return id?.split(/\s+/).filter(Boolean) ?? [];
    }),
  );

  if (uniqueIds.size > 0) {
    return [...uniqueIds].join(" ");
  }

  return undefined;
}

export function mergeControlGroupOptionProps<
  T extends { input?: Partial<InputHTMLAttributes> },
>(
  groupProps: T | undefined,
  props: T | undefined,
  description: string | undefined,
) {
  return {
    ...groupProps,
    ...props,
    input: {
      ...groupProps?.input,
      ...props?.input,
      "aria-describedby": mergeControlGroupDescriptionIds(
        description,
        groupProps?.input?.["aria-describedby"],
        props?.input?.["aria-describedby"],
      ),
    },
  };
}
