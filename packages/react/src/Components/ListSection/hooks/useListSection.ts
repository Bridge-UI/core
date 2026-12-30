// ** External Imports
import { get, isNil, omit } from "es-toolkit/compat";
import { useMemo } from "react";

// ** Core Imports
import { resolveListSizeClasses } from "@bridge-ui/core/Domain";
import { cn, splitComponentProps } from "@bridge-ui/core/Utils";

// ** Local Imports
import { useListContext } from "@/Components/List/ListContext";
import { useListboxContext } from "@/Components/Listbox/ListboxContext";
import type {
  ListSectionOwnProps,
  ListSectionProps,
} from "@/Components/ListSection/listSection.types";
import { useListSectionContext } from "@/Components/ListSection/ListSectionContext";
import {
  derived,
  mergePartBind,
  useBridgeUIComponent,
  useBridgeUIMergedRegistryClasses,
} from "@/Utils";

const listSectionBridgeKeys = [
  "as",
  "inset",
  "title",
  "sticky",
  "classes",
  "customProps",
] as const satisfies readonly (keyof ListSectionOwnProps)[];

export function useListSection(props: ListSectionProps) {
  const listContext = useListContext();
  const listboxContext = useListboxContext();
  const listSection = useListSectionContext();

  const { componentProps, inheritedAttrs } = splitComponentProps<
    ListSectionProps,
    typeof listSectionBridgeKeys
  >({
    props,
    bridgeKeys: listSectionBridgeKeys,
  });

  const {
    merged,
    components,
    entry: bridgeListSection,
  } = useBridgeUIComponent<ListSectionOwnProps, "ListSection">({
    props: componentProps,
    componentName: "ListSection",
  });

  const children = derived(() => {
    return props.children;
  });

  const rootInheritedAttrs = derived(() => {
    return omit(inheritedAttrs, ["children"]);
  });

  const customProps = derived(() => {
    return merged.customProps;
  });

  const mergedClasses = useBridgeUIMergedRegistryClasses({
    props: componentProps,
    entry: bridgeListSection,
  });

  const isDense = derived(() => {
    return listContext?.dense ?? false;
  });

  const sizeClasses = useMemo(() => {
    return resolveListSizeClasses(components, listContext?.size);
  }, [components, listContext?.size]);

  const isHidden = derived(() => {
    return listSection?.hidden ?? false;
  });

  const label = derived(() => {
    return merged.title ?? children;
  });

  const isDivRoot = derived(() => {
    return merged.as === "div";
  });

  const rootBind = derived(() => {
    return mergePartBind(customProps?.root, rootInheritedAttrs, {
      role: isNil(listboxContext) ? undefined : "presentation",
      className: cn({
        "mt-1 list-none first:mt-0": true,
        "sticky top-0 z-10 bg-white dark:bg-dark-800":
          merged.sticky && !isDivRoot,
        [get(mergedClasses, "root") ?? ""]: true,
      }),
    });
  });

  const titleBind = derived(() => {
    return mergePartBind(
      customProps?.title,
      {},
      {
        role: "presentation",
        className: cn({
          "sticky top-0 z-10 bg-white dark:bg-dark-800":
            merged.sticky && isDivRoot,
          "px-2": isNil(listboxContext),
          "py-1": isNil(listboxContext) && isDense,
          "py-1.5": isNil(listboxContext) && !isDense,
          [listboxContext?.sizeClasses?.option ?? ""]: !isNil(listboxContext),
          "font-medium text-dark-500 dark:text-dark-400": true,
          [isNil(listboxContext) ? sizeClasses.section : "text-xs"]: true,
          "pl-14": merged.inset,
          [get(mergedClasses, "title") ?? ""]: true,
        }),
      },
    );
  });

  return {
    label,
    merged,
    rootBind,
    isHidden,
    titleBind,
  };
}
