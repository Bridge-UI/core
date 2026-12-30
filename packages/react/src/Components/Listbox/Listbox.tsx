// ** External Imports
import { get, isNil, noop } from "es-toolkit/compat";
import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

// ** Core Imports
import {
  entriesFromListboxOptions,
  flattenListboxOptions,
  LISTBOX_VIRTUAL_CHILDREN_WARNING,
  mapListboxEntriesToRows,
  mapListboxOptionIndexes,
  upsertListboxOption,
  type ListboxOption,
  type ListboxRow,
  type ListboxValue,
} from "@bridge-ui/core/Domain";
import { modalSizeProps } from "@bridge-ui/core/Tokens";
import { cn } from "@bridge-ui/core/Utils";

// ** Local Imports
import { useResolveMessage } from "@/Adapters/I18n";
import { ActionFooter } from "@/Components/ActionFooter";
import { FieldOverlay } from "@/Components/FieldOverlay";
import { List } from "@/Components/List";
import { useListbox } from "@/Components/Listbox/hooks/useListbox";
import type { ListboxProps } from "@/Components/Listbox/listbox.types";
import {
  ListboxContext,
  type ListboxContextValue,
} from "@/Components/Listbox/ListboxContext";
import { loadListboxVirtualRows } from "@/Components/Listbox/loadListboxVirtualRows";
import { ListItem } from "@/Components/ListItem";
import { ListSection } from "@/Components/ListSection";
import { Progress } from "@/Components/Progress";
import { derived, mergeNestedComponentProps } from "@/Utils";

const ListboxVirtualRows = lazy(loadListboxVirtualRows);

const listboxLibDefaults = {
  size: "md",
  color: "primary",
} as const;

function Listbox({
  slots,
  options,
  entries,
  rounded,
  overlay,
  onApply,
  children,
  onCancel,
  onSelect,
  anchorEl,
  listboxId,
  labelledBy,
  show = false,
  onShowChange,
  loading = false,
  multiple = false,
  showCheckmark = true,
  highlightedIndex = -1,
  hideEmptyMessage = false,
  disableAutoFocus = false,
  onRegisteredOptionsChange,
  placement = "bottom-start",
  isSelected: isSelectedProp,
  emptyMessage: emptyMessageProp,
  loadingMessage: loadingMessageProp,
  ...ownProps
}: ListboxProps) {
  const resolveMessage = useResolveMessage();
  const emptyMessage = emptyMessageProp ?? resolveMessage("No options");
  const loadingMessage = loadingMessageProp ?? resolveMessage("Loading...");

  const resolvedOptions = useMemo(() => {
    return options ?? [];
  }, [options]);

  const {
    merged,
    checkClass,
    scrollBind,
    footerBind,
    showFooter,
    messageBind,
    surfaceBind,
    sizeClasses,
    mergedClasses,
    applyButtonProps,
    optionHoverClass,
    cancelButtonProps,
    optionSelectedClass,
    optionHighlightedClass,
  } = useListbox(
    {
      ...ownProps,
      rounded,
      loading,
      multiple,
      anchorEl,
      listboxId,
      placement,
      labelledBy,
      emptyMessage,
      showCheckmark,
      highlightedIndex,
      hideEmptyMessage,
      disableAutoFocus,
      options: resolvedOptions,
      isSelected: isSelectedProp,
    },
    listboxLibDefaults,
    { overlay },
  );

  const resolvedEntries = useMemo(() => {
    if (entries) {
      return entries;
    }

    return entriesFromListboxOptions(resolvedOptions);
  }, [entries, resolvedOptions]);

  const flatOptions = useMemo(() => {
    return flattenListboxOptions(resolvedEntries);
  }, [resolvedEntries]);

  const optionIndexes = useMemo(() => {
    return mapListboxOptionIndexes(flatOptions);
  }, [flatOptions]);

  const hasComposedChildren = !isNil(children);

  const isVirtual =
    merged.virtual === true &&
    !hasComposedChildren &&
    merged.disableMaxHeight !== true;

  const virtualIgnored = merged.virtual === true && hasComposedChildren;

  useEffect(() => {
    if (virtualIgnored && process.env.NODE_ENV !== "production") {
      console.warn(LISTBOX_VIRTUAL_CHILDREN_WARNING);
    }
  }, [virtualIgnored]);

  // Loads the rows before the first open.
  useEffect(() => {
    if (isVirtual) {
      void loadListboxVirtualRows();
    }
  }, [isVirtual]);

  const showEmptyState =
    !loading &&
    !hasComposedChildren &&
    flatOptions.length === 0 &&
    hideEmptyMessage !== true;

  const resolvedCheckClass = cn(checkClass, mergedClasses.check);

  const registeredOptionsRef = useRef<ListboxOption[]>([]);
  const [registeredOptions, setRegisteredOptions] = useState<ListboxOption[]>(
    [],
  );

  const resolveSelected = useCallback(
    (value: ListboxValue) => {
      return isSelectedProp?.(value) ?? false;
    },
    [isSelectedProp],
  );

  const mappedRows = useMemo(() => {
    return mapListboxEntriesToRows(resolvedEntries, resolveSelected);
  }, [resolveSelected, resolvedEntries]);

  const handleSelect = useCallback(
    (option: ListboxOption) => {
      if (option.disabled) {
        return;
      }

      onSelect?.(option);
    },
    [onSelect],
  );

  const handleApply = useCallback(() => {
    onApply?.();

    onShowChange?.(false);
  }, [onApply, onShowChange]);

  const handleCancel = useCallback(() => {
    onCancel?.();

    onShowChange?.(false);
  }, [onCancel, onShowChange]);

  const registerOption = useCallback(
    (option: ListboxOption) => {
      // Mapped options are already known, only composed ones register.
      if (!hasComposedChildren) {
        return noop;
      }

      const next = upsertListboxOption(registeredOptionsRef.current, option);

      if (next !== registeredOptionsRef.current) {
        registeredOptionsRef.current = next;
        setRegisteredOptions(next);
      }

      return () => {
        registeredOptionsRef.current = registeredOptionsRef.current.filter(
          (entry) => String(entry.value) !== String(option.value),
        );
        setRegisteredOptions([...registeredOptionsRef.current]);
      };
    },
    [hasComposedChildren],
  );

  const getOptionIndex = useCallback(
    (value: ListboxValue) => {
      if (!hasComposedChildren) {
        return optionIndexes.get(String(value)) ?? -1;
      }

      return registeredOptionsRef.current.findIndex(
        (option) => String(option.value) === String(value),
      );
    },
    [optionIndexes, hasComposedChildren],
  );

  useEffect(() => {
    if (!hasComposedChildren) {
      return;
    }

    onRegisteredOptionsChange?.(registeredOptions);
  }, [registeredOptions, hasComposedChildren, onRegisteredOptionsChange]);

  const listboxContext = useMemo((): ListboxContextValue => {
    return {
      listboxId,
      sizeClasses,
      showCheckmark,
      getOptionIndex,
      registerOption,
      highlightedIndex,
      optionHoverClass,
      optionSelectedClass,
      onSelect: handleSelect,
      optionHighlightedClass,
      isSelected: resolveSelected,
      checkClass: resolvedCheckClass,
      optionCount: isVirtual ? flatOptions.length : undefined,
      mergedClasses: {
        optionHover: mergedClasses.optionHover,
        optionSelected: mergedClasses.optionSelected,
        optionHighlighted: mergedClasses.optionHighlighted,
      },
    };
  }, [
    listboxId,
    sizeClasses,
    handleSelect,
    showCheckmark,
    getOptionIndex,
    registerOption,
    resolveSelected,
    highlightedIndex,
    optionHoverClass,
    resolvedCheckClass,
    optionSelectedClass,
    optionHighlightedClass,
    mergedClasses.optionHover,
    mergedClasses.optionSelected,
    mergedClasses.optionHighlighted,
    isVirtual,
    flatOptions.length,
  ]);

  const menuProps = merged.customProps?.menu;
  const listProps = merged.customProps?.list;
  const drawerProps = merged.customProps?.drawer;
  const listItemProps = merged.customProps?.listItem;
  const progressProps = merged.customProps?.progress;
  const listSectionProps = merged.customProps?.listSection;

  // The width of the rendered options changes while a virtual list scrolls, so
  // the menu and the modal cannot take their width from them.
  const matchWidth = merged.matchWidth ?? (isVirtual ? true : undefined);

  const modalProps = derived(() => {
    const modal = merged.customProps?.modal;

    if (!isVirtual) {
      return modal;
    }

    const panel = modal?.customProps?.panel;

    return {
      ...modal,
      customProps: {
        ...modal?.customProps,
        panel: {
          ...panel,
          className: cn(
            "w-full",
            get(modalSizeProps, modal?.size ?? "md"),
            panel?.className,
          ),
        },
      },
    };
  });

  const renderRow = (row: ListboxRow, index?: number) => {
    if (row.kind === "section") {
      return (
        <ListSection
          key={row.key}
          title={row.title}
          data-index={index}
          sticky={row.sticky}
          {...listSectionProps}
        />
      );
    }

    const { option, selected } = row;

    return (
      <ListItem
        interactive
        key={row.key}
        data-index={index}
        value={option.value}
        disabled={option.disabled}
        secondary={option.description}
        primary={slots?.option ? undefined : option.label}
        {...listItemProps}
      >
        {slots?.option?.({ option, selected })}
      </ListItem>
    );
  };

  return (
    <FieldOverlay
      show={show}
      overlay={overlay}
      onShowChange={onShowChange}
      customProps={{
        modal: modalProps,
        drawer: drawerProps,
        menu: {
          anchorEl,
          placement,
          disableAutoFocus,
          ...(!isNil(rounded) ? { rounded } : {}),
          ...(!isNil(matchWidth) ? { matchWidth } : {}),
          ...menuProps,
        },
      }}
    >
      <div className={surfaceBind}>
        {slots?.beforeOptions}

        {loading ? (
          <>
            <Progress
              size="xs"
              aria-hidden
              color={merged.color}
              {...mergeNestedComponentProps(progressProps, {
                className: "shrink-0",
                classes: { bar: mergedClasses.loading },
              })}
            />

            <div {...messageBind}>{slots?.loading ?? loadingMessage}</div>
          </>
        ) : (
          <div {...scrollBind}>
            <ListboxContext.Provider value={listboxContext}>
              <List
                role="listbox"
                id={listboxId}
                aria-labelledby={labelledBy}
                aria-multiselectable={multiple || undefined}
                {...mergeNestedComponentProps(listProps)}
              >
                {hasComposedChildren ? (
                  children
                ) : isVirtual ? (
                  <Suspense fallback={null}>
                    <ListboxVirtualRows
                      rows={mappedRows}
                      listboxId={listboxId}
                      renderRow={renderRow}
                      highlightedIndex={highlightedIndex}
                    />
                  </Suspense>
                ) : (
                  mappedRows.map((row) => renderRow(row))
                )}
              </List>
            </ListboxContext.Provider>
          </div>
        )}

        {showEmptyState && !slots?.empty ? (
          <div {...messageBind}>{emptyMessage}</div>
        ) : null}

        {showEmptyState && slots?.empty ? slots.empty : null}

        {slots?.afterOptions}

        {showFooter ? (
          <div {...footerBind}>
            {slots?.footer ? (
              slots.footer({ apply: handleApply, cancel: handleCancel })
            ) : (
              <ActionFooter
                color={merged.color}
                onApply={handleApply}
                onCancel={handleCancel}
                customProps={{
                  applyButton: applyButtonProps,
                  cancelButton: cancelButtonProps,
                }}
              />
            )}
          </div>
        ) : null}
      </div>
    </FieldOverlay>
  );
}

export default Listbox;
