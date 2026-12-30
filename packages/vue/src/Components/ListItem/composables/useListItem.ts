// ** External Imports
import { get, isNil, isNull, omit } from "es-toolkit/compat";
import {
  computed,
  getCurrentInstance,
  inject,
  onBeforeUnmount,
  onMounted,
  toValue,
  useAttrs,
  useSlots,
  watch,
} from "vue";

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
import { LIST_INJECTION_KEY } from "@/Components/List/listInjectionKey";
import { LISTBOX_INJECTION_KEY } from "@/Components/Listbox/listboxInjectionKey";
import type {
  ListItemOwnProps,
  ListItemProps,
} from "@/Components/ListItem/listItem.types";
import {
  hasNamedSlot,
  mergePartBind,
  useBridgeUIComponent,
  useBridgeUIMergedRegistryClasses,
} from "@/Utils";
import { resolveLinkAsProps, type LinkAsTag } from "@/Utils/linkAs";

const listItemBridgeKeys = [
  "as",
  "rel",
  "href",
  "role",
  "size",
  "dense",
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

type ListItemMerged<T extends LinkAsTag = "a"> = MergeLibDefaults<
  ListItemOwnProps<T>,
  ListItemLibDefaults
>;

export function useListItem<T extends LinkAsTag = "a">(
  props: ListItemOwnProps<T>,
  libDefaults: ListItemLibDefaults,
  slots: ReturnType<typeof useSlots>,
) {
  const attrs = useAttrs();

  const listContext = inject(LIST_INJECTION_KEY, null);
  const listboxContextRef = inject(LISTBOX_INJECTION_KEY, null);
  const hasListboxContext = !isNil(listboxContextRef);

  const split = computed(() => {
    return splitComponentProps<ListItemProps<T>, typeof listItemBridgeKeys>({
      props: { ...attrs, ...props },
      bridgeKeys: listItemBridgeKeys,
    });
  });

  const {
    merged,
    components,
    entry: bridgeListItem,
  } = useBridgeUIComponent<ListItemMerged<T>, "ListItem">({
    libDefaults,
    componentName: "ListItem",
    props: () => split.value.componentProps,
  });

  const listboxContext = computed(() => {
    return listboxContextRef ? toValue(listboxContextRef) : null;
  });

  const listboxOption = computed((): null | ListboxOption => {
    if (!hasListboxContext) {
      return null;
    }

    return listboxOptionFromComposedItem({
      value: merged.value.value,
      primary: merged.value.primary,
      disabled: merged.value.disabled,
      secondary: merged.value.secondary,
    });
  });

  let unregister: undefined | (() => void);

  watch(
    () => {
      const option = listboxOption.value;

      if (!option) {
        return null;
      }

      return `${String(option.value)}:${option.label}:${option.disabled}:${option.description ?? ""}`;
    },
    () => {
      unregister?.();
      unregister = undefined;

      const option = listboxOption.value;

      if (!option || !listboxContextRef) {
        return;
      }

      unregister = toValue(listboxContextRef).registerOption(option);
    },
    { immediate: true },
  );

  onBeforeUnmount(() => {
    unregister?.();
  });

  const isListboxOption = computed(() => {
    return !isNil(listboxOption.value);
  });

  const listboxSelected = computed(() => {
    if (!listboxOption.value || !listboxContext.value) {
      return false;
    }

    return listboxContext.value.isSelected(listboxOption.value.value);
  });

  const listboxOptionIndex = computed(() => {
    if (!listboxOption.value || !listboxContext.value) {
      return -1;
    }

    return listboxContext.value.getOptionIndex(listboxOption.value.value);
  });

  const listboxHighlighted = computed(() => {
    if (!listboxContext.value || listboxOptionIndex.value < 0) {
      return false;
    }

    return listboxContext.value.highlightedIndex === listboxOptionIndex.value;
  });

  const listboxOptionId = computed(() => {
    if (!listboxContext.value?.listboxId || listboxOptionIndex.value < 0) {
      return undefined;
    }

    return getListboxOptionId(
      listboxContext.value.listboxId,
      listboxOptionIndex.value,
    );
  });

  function scrollHighlightedIntoView() {
    // The options of a virtual list also mount while it scrolls, so there the
    // list keeps the highlighted one in view.
    if (!isNil(listboxContext.value?.optionCount)) {
      return;
    }

    if (!listboxHighlighted.value || !listboxOptionId.value) {
      return;
    }

    scrollListboxOptionIntoView(listboxOptionId.value);
  }

  onMounted(() => {
    scrollHighlightedIntoView();
  });

  watch([listboxOptionId, listboxHighlighted], scrollHighlightedIntoView, {
    flush: "post",
  });

  const customProps = computed(() => {
    return merged.value.customProps;
  });

  const mergedClasses = useBridgeUIMergedRegistryClasses({
    entry: bridgeListItem,
    props: () => split.value.componentProps,
  });

  const isDense = computed(() => {
    const vnodeProps = getCurrentInstance()?.vnode.props ?? {};

    if ("dense" in vnodeProps) {
      return props.dense === true;
    }

    if (props.dense === true) {
      return true;
    }

    return listContext ? toValue(listContext).dense : false;
  });

  const sizeClasses = computed(() => {
    // Listbox owns its own size scale; rows inside it keep the List default.
    const size = hasListboxContext
      ? undefined
      : (merged.value.size ??
        (listContext ? toValue(listContext).size : undefined));

    return resolveListSizeClasses(components.value, size);
  });

  const hasPrimary = computed(() => {
    return (
      hasNamedSlot(slots, "primary") ||
      hasNamedSlot(slots, "default") ||
      Boolean(merged.value.primary)
    );
  });

  const hasSecondary = computed(() => {
    return hasNamedSlot(slots, "secondary") || Boolean(merged.value.secondary);
  });

  const resolvedSelectedIcon = computed((): null | IconSource => {
    if (isListboxOption.value) {
      if (!listboxSelected.value || !listboxContext.value?.showCheckmark) {
        return null;
      }

      return "check";
    }

    if (!merged.value.selected) {
      return null;
    }

    if (isNull(merged.value.selectedIcon)) {
      return null;
    }

    return merged.value.selectedIcon ?? "check";
  });

  const hasEnd = computed(() => {
    return hasNamedSlot(slots, "end") || resolvedSelectedIcon.value != null;
  });

  const rootInheritedAttrs = computed(() => {
    return omit(split.value.inheritedAttrs, []);
  });

  const rootBind = computed(() => {
    return mergePartBind(customProps.value?.root, rootInheritedAttrs.value, {
      role: isListboxOption.value ? "presentation" : undefined,
      class: cn({
        "list-none": true,
        "border-b border-black/10 last:border-b-0 dark:border-white/10":
          merged.value.divider,
        [get(mergedClasses.value, "root") ?? ""]: true,
      }),
    });
  });

  const isLink = computed(() => {
    return Boolean(merged.value.href) && !isListboxOption.value;
  });

  const isInteractiveRow = computed(() => {
    return Boolean(
      merged.value.interactive || isListboxOption.value || isLink.value,
    );
  });

  const interactiveTag = computed(() => {
    if (!isLink.value) {
      return "div";
    }

    if (merged.value.disabled || merged.value.linkAs == null) {
      return "a";
    }

    return merged.value.linkAs;
  });

  const interactiveBind = computed(() => {
    if (!isInteractiveRow.value) {
      return null;
    }

    const bind = mergePartBind(
      customProps.value?.interactive,
      resolveLinkAsProps(
        merged.value.linkAs,
        merged.value.linkProps,
        interactiveTag.value,
      ),
      {
        id: listboxOptionId.value,
        "aria-disabled": merged.value.disabled ? true : undefined,
        rel:
          isLink.value && !merged.value.disabled ? merged.value.rel : undefined,
        "data-selected":
          merged.value.selected || listboxSelected.value ? true : undefined,
        "aria-selected": isListboxOption.value
          ? listboxSelected.value
          : undefined,
        "aria-setsize": listboxOptionId.value
          ? listboxContext.value?.optionCount
          : undefined,
        href:
          isLink.value && !merged.value.disabled
            ? merged.value.href
            : undefined,
        target:
          isLink.value && !merged.value.disabled
            ? merged.value.target
            : undefined,
        role: isListboxOption.value
          ? "option"
          : isLink.value
            ? undefined
            : merged.value.role,
        onMousedown: isListboxOption.value
          ? (event: MouseEvent) => {
              event.preventDefault();
            }
          : undefined,
        "aria-posinset":
          listboxOptionId.value && listboxContext.value?.optionCount
            ? listboxOptionIndex.value + 1
            : undefined,
        tabindex:
          merged.value.disabled || isListboxOption.value
            ? -1
            : isLink.value
              ? undefined
              : 0,
        onClick: isListboxOption.value
          ? () => {
              if (listboxOption.value) {
                listboxContext.value?.onSelect(listboxOption.value);
              }
            }
          : undefined,
        class: cn({
          "flex w-full min-w-0 items-center gap-x-2 rounded-md text-left text-dark-900 outline-hidden transition-colors dark:text-dark-100": true,
          [sizeClasses.value.item]: !isListboxOption.value,
          "no-underline": isLink.value,
          "cursor-pointer select-none": !merged.value.disabled,
          "px-2": !isListboxOption.value,
          "py-1.5": !isListboxOption.value && !isDense.value,
          "py-1": !isListboxOption.value && isDense.value,
          "hover:bg-black/5 focus-visible:bg-black/5 dark:hover:bg-white/10 dark:focus-visible:bg-white/10":
            !merged.value.disabled && !isListboxOption.value,
          "bg-dark-100 font-medium text-dark-900 dark:bg-white/15 dark:text-white":
            merged.value.selected && !isListboxOption.value,
          [listboxContext.value?.optionHoverClass ?? ""]:
            isListboxOption.value &&
            !merged.value.disabled &&
            !listboxSelected.value,
          [listboxContext.value?.mergedClasses.optionHover ?? ""]:
            isListboxOption.value &&
            !merged.value.disabled &&
            !listboxSelected.value,
          [listboxContext.value?.optionSelectedClass ?? ""]:
            isListboxOption.value && listboxSelected.value,
          [listboxContext.value?.mergedClasses.optionSelected ?? ""]:
            isListboxOption.value && listboxSelected.value,
          [listboxContext.value?.optionHighlightedClass ?? ""]:
            isListboxOption.value &&
            listboxHighlighted.value &&
            !listboxSelected.value,
          [listboxContext.value?.mergedClasses.optionHighlighted ?? ""]:
            isListboxOption.value &&
            listboxHighlighted.value &&
            !listboxSelected.value,
          "opacity-50 pointer-events-none": merged.value.disabled,
          [listboxContext.value?.sizeClasses?.option ?? ""]:
            isListboxOption.value,
          [get(mergedClasses.value, "interactive") ?? ""]: true,
        }),
      },
    );

    if (!isLink.value || !merged.value.disabled) {
      return bind;
    }

    return {
      ...bind,
      rel: undefined,
      href: undefined,
      target: undefined,
    };
  });

  const rowClass = computed(() => {
    return cn({
      "flex w-full min-w-0 items-center gap-x-2": true,
      "rounded-md text-dark-900 dark:text-dark-100": !isInteractiveRow.value,
      [sizeClasses.value.item]: !isInteractiveRow.value,
      "px-2": !isInteractiveRow.value,
      "py-1.5": !isInteractiveRow.value && !isDense.value,
      "py-1": !isInteractiveRow.value && isDense.value,
    });
  });

  const startBind = computed(() => {
    return mergePartBind(
      customProps.value?.start,
      {},
      cn({
        "flex shrink-0 items-center text-dark-600 dark:text-dark-300": true,
        [get(mergedClasses.value, "start") ?? ""]: true,
      }),
    );
  });

  const contentBind = computed(() => {
    return mergePartBind(
      customProps.value?.content,
      {},
      cn({
        "min-w-0 flex-1": true,
        [get(mergedClasses.value, "content") ?? ""]: true,
      }),
    );
  });

  const primaryBind = computed(() => {
    return mergePartBind(
      customProps.value?.primary,
      {},
      cn({
        "block truncate font-medium": true,
        [sizeClasses.value.primary]: !isListboxOption.value,
        [listboxContext.value?.sizeClasses?.primary ?? ""]:
          isListboxOption.value,
        "leading-normal": true,
        [get(mergedClasses.value, "primary") ?? ""]: true,
      }),
    );
  });

  const secondaryBind = computed(() => {
    return mergePartBind(
      customProps.value?.secondary,
      {},
      cn({
        "mt-0.5 block truncate text-dark-500 dark:text-dark-400": true,
        [sizeClasses.value.secondary]: !isListboxOption.value,
        [listboxContext.value?.sizeClasses?.secondary ?? ""]:
          isListboxOption.value,
        "leading-normal": true,
        [get(mergedClasses.value, "secondary") ?? ""]: true,
      }),
    );
  });

  const endBind = computed(() => {
    return mergePartBind(
      customProps.value?.end,
      {},
      cn({
        "ml-auto flex shrink-0 items-center": true,
        [get(mergedClasses.value, "end") ?? ""]: true,
      }),
    );
  });

  const selectedIconBind = computed(() => {
    return mergePartBind(
      customProps.value?.selectedIcon,
      {},
      {
        class: cn({
          "block shrink-0": true,
          [sizeClasses.value.icon]: !isListboxOption.value,
          [listboxContext.value?.checkClass ?? ""]: isListboxOption.value,
          [get(mergedClasses.value, "selectedIcon") ?? ""]: true,
        }),
      },
    );
  });

  return {
    merged,
    hasEnd,
    endBind,
    rootBind,
    rowClass,
    startBind,
    hasPrimary,
    contentBind,
    primaryBind,
    hasSecondary,
    secondaryBind,
    interactiveTag,
    interactiveBind,
    selectedIconBind,
    resolvedSelectedIcon,
  };
}
