// ** External Imports
import { get, isNil, isNull, omit } from "es-toolkit/compat";
import { useEffect, useMemo, type ElementType, type MouseEvent } from "react";

// ** Core Imports
import {
  getListboxOptionId,
  listboxOptionFromComposedItem,
  resolveListSizeClasses,
  scrollListboxOptionIntoView,
  type ListboxOption,
} from "@bridge-ui/core/Domain";
import {
  cn,
  splitComponentProps,
  type LibDefaultsShape,
  type MergeLibDefaults,
} from "@bridge-ui/core/Utils";

// ** Local Imports
import type { IconSource } from "@/Adapters/Icon";
import { useListContext } from "@/Components/List/ListContext";
import { useListboxContext } from "@/Components/Listbox/ListboxContext";
import type {
  ListItemOwnProps,
  ListItemProps,
} from "@/Components/ListItem/listItem.types";
import {
  derived,
  hasNamedSlot,
  hasSlotOrProp,
  isPropPresent,
  mergePartBind,
  useBridgeUIComponent,
  useBridgeUIMergedRegistryClasses,
} from "@/Utils";
import { resolveLinkAsProps } from "@/Utils/linkAs";

const listItemBridgeKeys = [
  "as",
  "rel",
  "href",
  "role",
  "size",
  "dense",
  "slots",
  "value",
  "linkAs",
  "target",
  "classes",
  "divider",
  "primary",
  "disabled",
  "selected",
  "linkProps",
  "secondary",
  "customProps",
  "interactive",
  "selectedIcon",
] as const satisfies readonly (keyof ListItemOwnProps)[];

type ListItemLibDefaults = LibDefaultsShape<ListItemOwnProps, "role">;

type ListItemMerged<T extends ElementType = "a"> = MergeLibDefaults<
  ListItemOwnProps<T>,
  ListItemLibDefaults
>;

export function useListItem<T extends ElementType = "a">(
  props: ListItemProps<T>,
  libDefaults: ListItemLibDefaults,
) {
  const listContext = useListContext();
  const listboxContext = useListboxContext();

  const { componentProps, inheritedAttrs } = splitComponentProps<
    ListItemProps<T>,
    typeof listItemBridgeKeys
  >({
    props,
    bridgeKeys: listItemBridgeKeys,
  });

  const {
    merged,
    components,
    entry: bridgeListItem,
  } = useBridgeUIComponent<ListItemMerged<T>, "ListItem">({
    libDefaults,
    props: componentProps,
    componentName: "ListItem",
  });

  const hasListboxContext = !isNil(listboxContext);

  const listboxOption = useMemo((): null | ListboxOption => {
    if (!hasListboxContext) {
      return null;
    }

    return listboxOptionFromComposedItem({
      value: merged.value,
      primary: merged.primary,
      disabled: merged.disabled,
      secondary: merged.secondary,
    });
  }, [
    merged.value,
    merged.primary,
    merged.disabled,
    merged.secondary,
    hasListboxContext,
  ]);

  useEffect(() => {
    if (!listboxOption) {
      return;
    }

    const register = listboxContext?.registerOption;

    if (!register) {
      return;
    }

    return register(listboxOption);
  }, [listboxOption, listboxContext?.registerOption]);

  const listboxSelected = derived(() => {
    if (!listboxOption || !listboxContext) {
      return false;
    }

    return listboxContext.isSelected(listboxOption.value);
  });

  const listboxOptionIndex = derived(() => {
    if (!listboxOption || !listboxContext) {
      return -1;
    }

    return listboxContext.getOptionIndex(listboxOption.value);
  });

  const listboxHighlighted = derived(() => {
    if (!listboxContext || listboxOptionIndex < 0) {
      return false;
    }

    return listboxContext.highlightedIndex === listboxOptionIndex;
  });

  const listboxOptionId = derived(() => {
    if (!listboxContext?.listboxId || listboxOptionIndex < 0) {
      return undefined;
    }

    return getListboxOptionId(listboxContext.listboxId, listboxOptionIndex);
  });

  // The options of a virtual list also mount while it scrolls, so there the list
  // keeps the highlighted one in view.
  const isVirtualOption = !isNil(listboxContext?.optionCount);

  useEffect(() => {
    if (isVirtualOption || !listboxHighlighted || !listboxOptionId) {
      return;
    }

    scrollListboxOptionIntoView(listboxOptionId);
  }, [isVirtualOption, listboxOptionId, listboxHighlighted]);

  const slots = derived(() => {
    return props.slots;
  });

  const children = derived(() => {
    return props.children;
  });

  const rootInheritedAttrs = derived(() => {
    return omit(inheritedAttrs, ["slots", "children"]);
  });

  const customProps = derived(() => {
    return merged.customProps;
  });

  const mergedClasses = useBridgeUIMergedRegistryClasses({
    props: componentProps,
    entry: bridgeListItem,
  });

  const isDense = derived(() => {
    return merged.dense ?? listContext?.dense ?? false;
  });

  const sizeClasses = useMemo(() => {
    // Listbox owns its own size scale; rows inside it keep the List default.
    const size = hasListboxContext
      ? undefined
      : (merged.size ?? listContext?.size);

    return resolveListSizeClasses(components, size);
  }, [components, merged.size, hasListboxContext, listContext?.size]);

  const hasPrimary = derived(() => {
    return (
      hasSlotOrProp(slots, "primary", merged.primary) || isPropPresent(children)
    );
  });

  const hasSecondary = derived(() => {
    return hasSlotOrProp(slots, "secondary", merged.secondary);
  });

  const isListboxOption = !isNil(listboxOption);
  const isLink = Boolean(merged.href) && !isListboxOption;
  const isInteractiveRow = Boolean(
    merged.interactive || isListboxOption || isLink,
  );
  const interactiveTag =
    isLink && !merged.disabled && merged.linkAs != null
      ? merged.linkAs
      : isLink
        ? "a"
        : "div";

  const resolvedSelectedIcon = useMemo((): null | IconSource => {
    if (isListboxOption) {
      if (!listboxSelected || !listboxContext?.showCheckmark) {
        return null;
      }

      return "check";
    }

    if (!merged.selected) {
      return null;
    }

    if (isNull(merged.selectedIcon)) {
      return null;
    }

    return merged.selectedIcon ?? "check";
  }, [
    isListboxOption,
    listboxSelected,
    merged.selected,
    merged.selectedIcon,
    listboxContext?.showCheckmark,
  ]);

  const hasEnd = derived(() => {
    return hasNamedSlot(slots, "end") || resolvedSelectedIcon != null;
  });

  const rootBind = derived(() => {
    return mergePartBind(customProps?.root, rootInheritedAttrs, {
      role: isListboxOption ? "presentation" : undefined,
      className: cn({
        "list-none": true,
        "border-b border-black/10 last:border-b-0 dark:border-white/10":
          merged.divider,
        [get(mergedClasses, "root") ?? ""]: true,
      }),
    });
  });

  const interactiveBind = derived(() => {
    if (!isInteractiveRow) {
      return null;
    }

    const bind = mergePartBind(
      customProps?.interactive,
      resolveLinkAsProps(merged.linkAs, merged.linkProps, interactiveTag),
      {
        id: listboxOptionId,
        "aria-disabled": merged.disabled ? true : undefined,
        rel: isLink && !merged.disabled ? merged.rel : undefined,
        href: isLink && !merged.disabled ? merged.href : undefined,
        target: isLink && !merged.disabled ? merged.target : undefined,
        "aria-selected": isListboxOption ? listboxSelected : undefined,
        role: isListboxOption ? "option" : isLink ? undefined : merged.role,
        "data-selected": merged.selected || listboxSelected ? true : undefined,
        tabIndex:
          merged.disabled || isListboxOption ? -1 : isLink ? undefined : 0,
        "aria-setsize": listboxOptionId
          ? listboxContext?.optionCount
          : undefined,
        "aria-posinset":
          listboxOptionId && listboxContext?.optionCount
            ? listboxOptionIndex + 1
            : undefined,
        onMouseDown: isListboxOption
          ? (event: MouseEvent) => {
              event.preventDefault();
            }
          : undefined,
        onClick: isListboxOption
          ? () => {
              if (listboxOption) {
                listboxContext?.onSelect(listboxOption);
              }
            }
          : undefined,
        className: cn({
          "flex w-full min-w-0 items-center gap-x-2 rounded-md text-left text-dark-900 outline-hidden transition-colors dark:text-dark-100": true,
          [sizeClasses.item]: !isListboxOption,
          "no-underline": isLink,
          "cursor-pointer select-none": !merged.disabled,
          "px-2": !isListboxOption,
          "py-1.5": !isListboxOption && !isDense,
          "py-1": !isListboxOption && isDense,
          "hover:bg-black/5 focus-visible:bg-black/5 dark:hover:bg-white/10 dark:focus-visible:bg-white/10":
            !merged.disabled && !isListboxOption,
          "bg-dark-100 font-medium text-dark-900 dark:bg-white/15 dark:text-white":
            merged.selected && !isListboxOption,
          [listboxContext?.optionHoverClass ?? ""]:
            isListboxOption && !merged.disabled && !listboxSelected,
          [listboxContext?.mergedClasses.optionHover ?? ""]:
            isListboxOption && !merged.disabled && !listboxSelected,
          [listboxContext?.optionSelectedClass ?? ""]:
            isListboxOption && listboxSelected,
          [listboxContext?.mergedClasses.optionSelected ?? ""]:
            isListboxOption && listboxSelected,
          [listboxContext?.optionHighlightedClass ?? ""]:
            isListboxOption && listboxHighlighted && !listboxSelected,
          [listboxContext?.mergedClasses.optionHighlighted ?? ""]:
            isListboxOption && listboxHighlighted && !listboxSelected,
          "opacity-50 pointer-events-none": merged.disabled,
          [listboxContext?.sizeClasses?.option ?? ""]: isListboxOption,
          [get(mergedClasses, "interactive") ?? ""]: true,
        }),
      },
    );

    if (!isLink || !merged.disabled) {
      return bind;
    }

    return {
      ...bind,
      rel: undefined,
      href: undefined,
      target: undefined,
    };
  });

  const rowClassName = derived(() => {
    return cn({
      "flex w-full min-w-0 items-center gap-x-2": true,
      "rounded-md text-dark-900 dark:text-dark-100": !isInteractiveRow,
      [sizeClasses.item]: !isInteractiveRow,
      "px-2": !isInteractiveRow,
      "py-1.5": !isInteractiveRow && !isDense,
      "py-1": !isInteractiveRow && isDense,
    });
  });

  const startBind = derived(() => {
    return mergePartBind(
      customProps?.start,
      {},
      cn({
        "flex shrink-0 items-center text-dark-600 dark:text-dark-300": true,
        [get(mergedClasses, "start") ?? ""]: true,
      }),
    );
  });

  const contentBind = derived(() => {
    return mergePartBind(
      customProps?.content,
      {},
      cn({
        "min-w-0 flex-1": true,
        [get(mergedClasses, "content") ?? ""]: true,
      }),
    );
  });

  const primaryBind = derived(() => {
    return mergePartBind(
      customProps?.primary,
      {},
      cn({
        "block truncate font-medium": true,
        [sizeClasses.primary]: !isListboxOption,
        [listboxContext?.sizeClasses?.primary ?? ""]: isListboxOption,
        "leading-normal": true,
        [get(mergedClasses, "primary") ?? ""]: true,
      }),
    );
  });

  const secondaryBind = derived(() => {
    return mergePartBind(
      customProps?.secondary,
      {},
      cn({
        "mt-0.5 block truncate text-dark-500 dark:text-dark-400": true,
        [sizeClasses.secondary]: !isListboxOption,
        [listboxContext?.sizeClasses?.secondary ?? ""]: isListboxOption,
        "leading-normal": true,
        [get(mergedClasses, "secondary") ?? ""]: true,
      }),
    );
  });

  const endBind = derived(() => {
    return mergePartBind(
      customProps?.end,
      {},
      cn({
        "ml-auto flex shrink-0 items-center": true,
        [get(mergedClasses, "end") ?? ""]: true,
      }),
    );
  });

  const selectedIconBind = derived(() => {
    return mergePartBind(
      customProps?.selectedIcon,
      {},
      {
        className: cn({
          "block shrink-0": true,
          [sizeClasses.icon]: !isListboxOption,
          [listboxContext?.checkClass ?? ""]: isListboxOption,
          [get(mergedClasses, "selectedIcon") ?? ""]: true,
        }),
      },
    );
  });

  const primaryContent = derived(() => {
    if (hasNamedSlot(slots, "primary")) {
      return slots?.primary;
    }

    const fallback = merged.primary ?? children;

    if (isPropPresent(fallback)) {
      return fallback;
    }

    return null;
  });

  const secondaryContent = derived(() => {
    if (hasNamedSlot(slots, "secondary")) {
      return slots?.secondary;
    }

    if (isPropPresent(merged.secondary)) {
      return merged.secondary;
    }

    return null;
  });

  return {
    slots,
    merged,
    hasEnd,
    endBind,
    rootBind,
    startBind,
    hasPrimary,
    contentBind,
    primaryBind,
    rowClassName,
    hasSecondary,
    secondaryBind,
    primaryContent,
    interactiveTag,
    interactiveBind,
    secondaryContent,
    selectedIconBind,
    resolvedSelectedIcon,
  };
}
